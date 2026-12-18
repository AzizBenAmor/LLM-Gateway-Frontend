// Mirrors Transaction.to_dict() from the backend (app/models/transaction.py).
// Amounts are strings, as the API sends them, so no precision is lost to floats.
// Newest first, like GET /api/transactions.

const TEAM_ID = 't1'
const USER_ID = 'u1'

function daysAgo(days, hours = 0) {
  return new Date(Date.now() - (days * 24 + hours) * 3600 * 1000).toISOString()
}

export const TRANSACTIONS = [
  {
    id: 'tx6', team_id: TEAM_ID, user_id: USER_ID, type: 'top_up', amount: '15.00',
    payment_method: 'fake', refund_of_id: null, description: 'Extra credit for the demo', created_at: daysAgo(0, 2),
  },
  {
    id: 'tx5', team_id: TEAM_ID, user_id: USER_ID, type: 'refund', amount: '-10.00',
    payment_method: 'fake', refund_of_id: 'tx4', description: 'Refund of tx4', created_at: daysAgo(2),
  },
  {
    id: 'tx4', team_id: TEAM_ID, user_id: USER_ID, type: 'top_up', amount: '10.00',
    payment_method: 'fake', refund_of_id: null, description: 'Wrong amount', created_at: daysAgo(2, 1),
  },
  {
    id: 'tx3', team_id: TEAM_ID, user_id: USER_ID, type: 'top_up', amount: '25.00',
    payment_method: 'fake', refund_of_id: null, description: 'Monthly top-up', created_at: daysAgo(9),
  },
  {
    id: 'tx2', team_id: TEAM_ID, user_id: USER_ID, type: 'top_up', amount: '25.00',
    payment_method: 'fake', refund_of_id: null, description: 'Monthly top-up', created_at: daysAgo(39),
  },
  // Older weekly top-ups, so there are enough rows to scroll through several pages.
  ...Array.from({ length: 45 }, (_, i) => ({
    id: `txw${i + 1}`, team_id: TEAM_ID, user_id: USER_ID, type: 'top_up', amount: '5.00',
    payment_method: 'fake', refund_of_id: null, description: 'Weekly top-up', created_at: daysAgo(45 + i * 7),
  })),
  {
    id: 'tx1', team_id: TEAM_ID, user_id: null, type: 'top_up', amount: '50.00',
    payment_method: 'fake', refund_of_id: null, description: 'Initial budget', created_at: daysAgo(400),
  },
]

// teams.budget: top-ups minus refunds minus what requests have cost.
export const BALANCE = { value: '38.412500' }
