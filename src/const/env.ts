const { PORT: ENV_PORT } = process.env

export default {
  PORT: Number(ENV_PORT) ?? 3000
}
