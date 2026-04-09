import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { socket } from "./SocketProvider";
import { Events } from "@/libs/constants";
import {
  useAnswerCallMutation,
  useEndCallMutation,
  useInitiateCallMutation,
  useRejectCallMutation,
} from "@/services/videoCallApi";
import VideoCallRoom from "@/components/VideoCall/VideoCallRoom";
import { closeDialog, openDialog } from "@/redux/slice/dialogSlice";
import { useDispatch } from "react-redux";
import { openSnackbar } from "@/redux/slice/snackbarSlice";

const VideoCallContext = createContext({});

// eslint-disable-next-line react-refresh/only-export-components
export const useVideoCallContext = () => {
  return useContext(VideoCallContext);
};

const VideoCallProvider = ({ children }) => {
  const [isInCall, setIsInCall] = useState(false);
  const [incomingCall, setIncomingCall] = useState(false);
  const [callId, setCallId] = useState(null);
  const [callerInfo, setCallerInfo] = useState(null);
  const [connection, setConnection] = useState(null);
  const dispatch = useDispatch();
  // const [pendingSDPOffer, setPendingSDPOffer] = useState(null);
  const pendingSDPOffer = useRef(null);
  // const peerConnection = useRef(null);

  const [initialCall] = useInitiateCallMutation();
  const [answerCall] = useAnswerCallMutation();
  const [rejectIncomingCall] = useRejectCallMutation();
  const [endCall] = useEndCallMutation();
  const pendingICECandidates = useRef([]);
  const setupPeerConnection = async ({ remoteUserId, callId }) => {
    try {
      const pc = new RTCPeerConnection({
        iceServers: [
          {
            urls: "stun:stun.relay.metered.ca:80",
          },
          {
            urls: "turn:global.relay.metered.ca:80",
            username: "2fe07a99523ad0fd64d5ee19",
            credential: "bBlbe6IRUVdLnml4",
          },
          {
            urls: "turn:global.relay.metered.ca:80?transport=tcp",
            username: "2fe07a99523ad0fd64d5ee19",
            credential: "bBlbe6IRUVdLnml4",
          },
          {
            urls: "turn:global.relay.metered.ca:443",
            username: "2fe07a99523ad0fd64d5ee19",
            credential: "bBlbe6IRUVdLnml4",
          },
          {
            urls: "turns:global.relay.metered.ca:443?transport=tcp",
            username: "2fe07a99523ad0fd64d5ee19",
            credential: "bBlbe6IRUVdLnml4",
          },
        ],
      });

      const localStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });

      const remoteStream = new MediaStream();

      pc.ontrack = (event) => {
        event.stream[0].getTracks().forEach((track) => {
          remoteStream.addTrack(track);
        });
      };

      localStream.getTracks().forEach((track) => {
        pc.addTrack(track, localStream);
      });

      pc.onicecandidate = (event) => {
        // console.log(event);
        if (event.candidate) {
          socket.emit(Events.ICE_CANDIDATE, {
            targetUserId: remoteUserId,
            candidate: event.candidate,
            callId,
          });
        }
      };

      // peerConnection.current = pc;
      // Offer tu client A gui len Signaling Server -> B
      async function createOffer() {
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        return offer;
      }
      // Tren client A, khi nhan 1 answer
      async function handleAnswer(answer) {
        await pc.setRemoteDescription(new RTCSessionDescription(answer));
        processQueuedCandidates(pc);
      }
      // Tren client B, khi nhan 1 offer
      async function handleOffer(offer) {
        await pc.setRemoteDescription(new RTCSessionDescription(offer));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        processQueuedCandidates(pc);

        return answer;
      }

      const closeConnection = () => {
        localStream.getTracks().forEach((track) => track.stop());
        pc.close();
      };

      function processQueuedCandidates(peerConnection) {
        if (pendingICECandidates.current.length > 0) {
          pendingICECandidates.current.forEach(async (candidate) => {
            await peerConnection.addIceCandidate(
              new RTCIceCandidate(candidate),
            );
          });
        }

        pendingICECandidates.current = [];
      }

      const handleNewCandidate = async (candidate) => {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
      };

      return {
        pc,
        createOffer,
        handleAnswer,
        handleOffer,
        closeConnection,
        remoteStream,
        localStream,
        handleNewCandidate,
        processQueuedCandidates,
      };
    } catch (error) {
      console.log(error);
    }
  };

  const cleanCall = useCallback(() => {
    if (connection) {
      connection.closeConnection();
    }

    setConnection(null);
    setIsInCall(false);
    setIncomingCall(false);
    setCallId(null);
    setCallerInfo(null);
  }, []);

  const endCurrentCall = useCallback(async () => {
    if (!isInCall) return;

    try {
      await endCall(callId).unwrap();
    } catch (err) {
      console.error("Error ending call:", err);
    } finally {
      cleanCall();
    }
  }, [callId, isInCall, cleanCall]);

  const handleIncomingCall = useCallback((data) => {
    // console.log("handleIncoming call", data);
    setIsInCall(false);
    setIncomingCall(true);
    setCallId(data.callId);
    setCallerInfo(data.caller);
    dispatch(
      openDialog({
        title: "Incoming call",
        contentType: "INCOMING_CALL_DIALOG",
        closeActionType: Events.CALL_REJECTED,
      }),
    );
  });

  useEffect(() => {
    if (incomingCall) {
      acceptCall();
    }
  }, [incomingCall]);

  useEffect(() => {
    socket.on(Events.INCOMING_CALL, handleIncomingCall);
    socket.on(Events.SDP_OFFER, async (data) => {
      pendingSDPOffer.current = data.sdp;
    });
    // socket.on(Events.SDP_OFFER, async (data) => {
    //   // tren user B
    //   if (!connection || !isInCall) return;

    //   const answer = await connection.handleOffer(data.sdp);

    //   socket.emit(Events.SDP_ANSWER, {
    //     targetUserId: callerInfo._id,
    //     sdp: answer,
    //     callId,
    //   });
    // });
    socket.on(Events.SDP_ANSWER, async (data) => {
      // tren nguoi A khi nhan duoc answer tu nguoi B
      if (!connection || !isInCall) return;
      await connection.handleAnswer(data.sdp);
    });

    socket.on(Events.ICE_CANDIDATE, (data) => {
      if (!connection || !isInCall || !connection.pc.remoteDescription) {
        pendingICECandidates.current.push(data.candidate);
        return;
      }
      connection.handleNewCandidate(data.candidate);
    });
    socket.on(Events.CALL_ENDED, cleanCall);
    socket.on(Events.CALL_REJECTED, () => {
      cleanCall();
      dispatch(
        openSnackbar({
          type: "info",
          message: "Your call was declined.",
        }),
      );
    });

    return () => {
      socket.off(Events.INCOMING_CALL);
      socket.off(Events.SDP_OFFER);
      socket.off(Events.SDP_ANSWER);
      socket.off(Events.ICE_CANDIDATE);
      socket.off(Events.CALL_ENDED);
      socket.off(Events.CALL_REJECTED);
    };
  }, [
    callId,
    callerInfo?._id,
    connection,
    handleIncomingCall,
    isInCall,
    cleanCall,
  ]);

  useEffect(() => {
    if (isInCall && callId) {
      const handleBeforeUnload = (e) => {
        e.preventDefault();
        // e.returnValue =
        //   "You have an ongoing call. Are you sure you want to leave?";
        endCurrentCall();
      };

      window.addEventListener("beforeunload", handleBeforeUnload);

      return () => {
        window.removeEventListener("beforeunload", handleBeforeUnload);
      };
    }
  }, [isInCall, callId, endCurrentCall]);

  async function startCall(userId) {
    try {
      const res = await initialCall(userId);
      if (res.error) {
        dispatch(
          openSnackbar({
            type: "error",
            message:
              res.error?.data?.message ||
              "Failed to start call. Please try again.",
          }),
        );
      }
      const peerConnection = await setupPeerConnection({
        callId: res.data.callId,
        remoteUserId: userId,
      });
      setIsInCall(true);
      setConnection(peerConnection);
      setCallId(res.data.callId);
      const offer = await peerConnection.createOffer();
      socket.emit(Events.SDP_OFFER, {
        targetUserId: userId,
        sdp: offer,
        callId: res.data.callId,
      });
      return res.data.callId;
      // console.log(pc);
    } catch (err) {
      dispatch(
        openSnackbar({
          type: "error",
          message:
            err?.data?.message || "Failed to start call. Please try again.",
        }),
      );
    }
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  async function acceptCall() {
    if (!incomingCall) return;

    await answerCall(callId).unwrap();

    const connection = await setupPeerConnection({
      callId: callId,
      remoteUserId: callerInfo._id,
    });
    if (pendingSDPOffer.current) {
      const answer = await connection.handleOffer(pendingSDPOffer.current);

      socket.emit(Events.SDP_ANSWER, {
        targetUserId: callerInfo._id,
        sdp: answer,
        callId,
      });

      pendingSDPOffer.current = null;

      connection.processQueuedCandidates(connection.pc);
    }

    setConnection(connection);

    setIsInCall(true);
    setIncomingCall(false);
    dispatch(closeDialog());
  }

  async function rejectCall() {
    if (!incomingCall) return;

    try {
      await rejectIncomingCall(callId).unwrap();
      // setIncomingCall(false);
      // setCallId(null);
      // setCallerInfo(null);
      cleanCall();
      dispatch(closeDialog());
    } catch (err) {
      console.err(err);
    }
  }

  return (
    <>
      <VideoCallContext.Provider
        value={{
          isInCall,
          setIsInCall,
          startCall,
          acceptCall,
          rejectCall,
          callerInfo,
          localStream: connection?.localStream,
          remoteStream: connection?.remoteStream,
          endCurrentCall,
        }}
      >
        {children}
        <VideoCallRoom />
      </VideoCallContext.Provider>
    </>
  );
};
export default VideoCallProvider;
