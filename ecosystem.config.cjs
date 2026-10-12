module.exports = {
  apps: [
    {
      name: "sayan-api",
      script: "dist/server.cjs",
      args: "--port 5000",
      env: {
        PORT: 5000,
        NODE_ENV: "production"
      },
      watch: false,
      autorestart: true,
      max_memory_restart: "500M"
    }
  ]
};
