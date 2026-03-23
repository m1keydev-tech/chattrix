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
  // useRejectCallMutation,
} from "@/services/videoCallApi";
import VideoCallRoom from "@/components/VideoCall/VideoCallRoom";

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

  // const [pendingSDPOffer, setPendingSDPOffer] = useState(null);
  const pendingSDPOffer = useRef(null);
  // const peerConnection = useRef(null);

  const [initialCall] = useInitiateCallMutation();
  const [answerCall] = useAnswerCallMutation();
  // const [rejectCall] = useRejectCallMutation();
  const [endCall] = useEndCallMutation();
  const pendingICECandidates = useRef([]);
  const setupPeerConnection = async ({ remoteUserId, callId }) => {
    try {
      const pc = new RTCPeerConnection({
        iceServers: [
          {
            urls: "stun:stun.l.google.com:19302",
          },
          {
            urls: "stun:stun1.l.google.com:19302",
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

  const handleIncomingCall = useCallback((data) => {
    console.log("handleIncoming call", data);
    setIsInCall(false);
    setIncomingCall(true);
    setCallId(data.callId);
    setCallerInfo(data.caller);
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
  }, [
    callId,
    callerInfo?._id,
    connection,
    handleIncomingCall,
    isInCall,
    cleanCall,
  ]);

  async function startCall(userId) {
    const res = await initialCall(userId);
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
    // console.log(pc);

    return res.data.callId;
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
  }

  async function endCurrentCall() {
    if (!isInCall) return;

    await endCall(callId).unwrap();
    cleanCall();
  }

  function cleanCall() {
    if (connection) {
      connection.closeConnection();
    }

    setConnection(null);
    setIsInCall(false);
    setIncomingCall(false);
    setCallId(null);
    setCallerInfo(null);
  }

  return (
    <>
      <VideoCallContext.Provider
        value={{
          isInCall,
          setIsInCall,
          startCall,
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
