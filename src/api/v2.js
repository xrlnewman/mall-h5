import request from '@/utils/request'

export const promotion = {
  groupBuyList: (params) => request.get('/promotions/group-buy', { params }),
  groupBuyDetail: (id) => request.get(`/promotions/group-buy/${id}`),
  openTeams: (id) => request.get(`/promotions/group-buy/${id}/teams`),
  joinGroupBuy: (id, teamId) => request.post(`/promotions/group-buy/${id}/join`, { team_id: teamId }),
  seckillList: () => request.get('/promotions/seckill'),
  seckillUpcoming: () => request.get('/promotions/seckill/upcoming'),
  seckillBuy: (id, qty) => request.post(`/promotions/seckill/${id}/buy`, { qty }),
  bargainList: () => request.get('/promotions/bargain'),
  startBargain: (id) => request.post(`/promotions/bargain/${id}/start`),
  helpBargain: (id) => request.post(`/promotions/bargain/${id}/help`),
  myBargains: () => request.get('/my/bargains'),
}

export const member = {
  levels: () => request.get('/member/levels'),
  me: () => request.get('/member/me'),
  signStatus: () => request.get('/member/sign-status'),
  sign: () => request.post('/member/sign'),
  rechargeOptions: () => request.get('/member/recharge-options'),
  recharge: (data) => request.post('/member/recharge', data),
  tasks: () => request.get('/member/tasks'),
}

export const distributor = {
  me: () => request.get('/distributor/me'),
  apply: (code) => request.post('/distributor/apply', { referrer_code: code }),
  commissions: () => request.get('/distributor/commissions'),
  withdraw: (data) => request.post('/distributor/withdraw', data),
}

export const invoice = {
  list: () => request.get('/invoices'),
  detail: (id) => request.get(`/invoices/${id}`),
  apply: (orderId, data) => request.post(`/invoices/orders/${orderId}/apply`, data),
}

export const im = {
  conversations: () => request.get('/im/conversations'),
  messages: (id, params) => request.get(`/im/conversations/${id}/messages`, { params }),
  start: (merchantId) => request.post('/im/conversations', { merchant_id: merchantId }),
  send: (id, data) => request.post(`/im/conversations/${id}/messages`, data),
}
