const api = '/api/v1'

export default {
  login: () => `${api}/login`,
  signup: () => `${api}/signup`,
  channels: () => `${api}/channels`,
  channel: (id) => `${api}/channels/${id}`,
  messages: () => `${api}/messages`,
}
