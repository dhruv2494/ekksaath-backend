export default {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "EkSath Super App API",
      version: "1.0.0",
      description: "API documentation",
    },
    servers: [
      {
        url: "http://72.61.174.104:3000",
      },
    ],
  },
  apis: ["./src/modules/**/*.js"],
};

