const { PORT: ENV_PORT, DATABASE_URL = '' } = process.env

export default {
  PORT: Number(ENV_PORT) ?? 3000,
  DATABASE_URL
}
