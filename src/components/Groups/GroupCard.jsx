import { Box, Card, CardContent, CardMedia, Typography } from "@mui/material";
import Button from "../Button";
import { Link } from "react-router-dom";
import { GroupActionButtons } from "./GroupActionButtons";

const GroupCard = ({
  id,
  name,
  coverImage,
  description,
  isMember,
  isRequestSent,
  role,
}) => {
  return (
    <>
      <Link to={`/groups/${id}`} className="flex h-full">
        <Card sx={{ display: "flex", flexDirection: "column", width: "100%" }}>
          <CardMedia
            component="img"
            style={{ height: 200 }}
            image={coverImage || "/public/wallpaper-group.jpg"}
            alt="green iguana"
            className="h-36 w-full object-cover sm:h-[320px]"
          />
          <CardContent
            sx={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              flex: 1,
            }}
          >
            <Box>
              <Typography gutterBottom variant="h5" component="div">
                {name}
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ marginBottom: "1rem" }}
              >
                {description}
              </Typography>
            </Box>

            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                gap: "1rem",
              }}
            >
              <GroupActionButtons
                id={id}
                isMember={isMember}
                isRequestSent={isRequestSent}
                role={role}
              />
            </Box>
          </CardContent>
        </Card>
      </Link>
    </>
  );
};
export default GroupCard;
