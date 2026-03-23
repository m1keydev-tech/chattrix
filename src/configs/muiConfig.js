import { createTheme } from "@mui/material";
// https://mui.com/material-ui/customization/how-to-customize/
export const theme = {
  palette: {
    primary: {
      main: "rgba(88, 101, 242, 1)",
    },
  },
  breakpoints: {
    values: {
      xs: 0,
      sm: 576,
      md: 768,
      lg: 1024,
      xl: 1280,
      "2xl": 1536,
    },
  },
};

export default createTheme(theme);
