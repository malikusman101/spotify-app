
import { TypographyVariantsOptions } from "@mui/material/styles";

export const typography: TypographyVariantsOptions = {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',

    h1: {
        fontSize: "2.25rem",
        fontWeight: 800,
        letterSpacing: "-0.04em"
    },
    h2: {
        fontSize: "1.875rem",
        fontWeight: 700,
        letterSpacing: "-0.03em"
    },
    h3: {
        fontSize: "1.5rem",
        fontWeight: 700,
        letterSpacing: "-0.025em"
    },
    h4: {
        fontSize: "1.25rem",
        fontWeight: 700,
        lineHeight: 1.3,
        letterSpacing: "-0.02em"
    },
    h5: {
        fontSize: "1.0625rem",
        fontWeight: 650,
        lineHeight: 1.3,
        letterSpacing: "-0.015em",
        "@media (min-width:600px)": {
            fontSize: "1.25rem"
        }
    },
    h6: {
        fontSize: "1rem",
        fontWeight: 600,
        lineHeight: 1.35,
        letterSpacing: "-0.01em"
    },
    subtitle2: {
        fontSize: "0.8125rem",
        fontWeight: 600,
        letterSpacing: "0.01em"
    },
    button: {
        textTransform: "none",
        fontWeight: 600
    },
    body1: {
        fontSize: "0.9375rem",
        lineHeight: 1.6
    },
    body2: {
        fontSize: "0.875rem",
        lineHeight: 1.55
    },
    caption: {
        fontSize: "0.78125rem",
        lineHeight: 1.45,
        letterSpacing: "0.01em"
    }
};
