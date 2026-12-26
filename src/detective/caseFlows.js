// Simplified flows for the case file simulations, keyed by case code. Each case has one or more flows.
// fault.at is the index of the step that fails. With `recovery` the flow carries on; without it, it stops there.
export const CASE_FLOWS = {
  'OP-GOLDEXVAULT': [
    {
      title: 'OPEN ACCOUNT',
      steps: [
        { label: 'Business',      log: 'A shop asks to open a vault account for its customer' },
        { label: 'Gateway',       log: 'Request passes the Kong API gateway' },
        { label: 'Subscription',  log: 'Business subscription is active' },
        { label: 'Vault account', log: 'Account created for cash, gold and silver' },
        { label: 'Ready',         log: 'Customer can now deposit and invest' },
      ],
      fault: { at: 2, button: 'Expire subscription', log: 'Subscription is not active. Account is not created' },
    },
    {
      title: 'INVEST',
      steps: [
        { label: 'Package',      log: 'Customer picks an investment package' },
        { label: 'Balance',      log: 'Vault balance covers the amount' },
        { label: 'Ledger',       log: 'Balance change and transaction row written together' },
        { label: 'Investment',   log: 'Investment created from the package' },
        { label: 'ROI schedule', log: 'Return dates set from the package schedule' },
      ],
      fault: { at: 1, button: 'Use low balance', log: 'Balance is too low. Nothing is deducted' },
    },
    {
      title: 'ROI RETURN',
      steps: [
        { label: 'Daily cron', log: 'Daily sweep finds investments that are due' },
        { label: 'BullMQ',     log: 'One job queued per investment' },
        { label: 'Calculate',  log: 'Return worked out with exact decimal math' },
        { label: 'Credit',     log: 'ROI credited, with balance and ledger row written together' },
        { label: 'Statement',  log: 'Payout shown in the investment statement' },
      ],
      fault: { at: 3, button: 'Fail payout job', log: 'Payout job failed. Failure logged, nothing credited', recovery: 'BullMQ retries after a backoff and the ROI is credited once' },
    },
    {
      title: 'GOLD WITHDRAWAL',
      steps: [
        { label: 'Request',      log: 'Withdrawal received with an idempotency key' },
        { label: 'Reserve',      log: 'Gold balance reserved before anything leaves the vault' },
        { label: 'PENDING row',  log: 'Transaction saved as PENDING' },
        { label: 'Shop service', log: 'External shop-trading service accepts the call' },
        { label: 'Confirm',      log: 'Balance and ledger row written in one DB transaction' },
      ],
      fault: { at: 3, button: 'Break shop service', log: 'No confirmation from the shop service. Row stays PENDING', recovery: 'Reconcile worker finds the PENDING row and settles the call' },
    },
  ],
  'OP-METADREAM': [
    {
      title: 'OPEN TRADING ACCOUNT',
      steps: [
        { label: 'Request',  log: 'User asks for a trading account' },
        { label: 'Validate', log: 'Account details are valid' },
        { label: 'Create',   log: 'Trading account created' },
        { label: 'Save',     log: 'Account saved in PostgreSQL' },
        { label: 'Ready',    log: 'Account is ready to trade' },
      ],
      fault: { at: 1, button: 'Send invalid details', log: 'Details are not valid. No account is created' },
    },
    {
      title: 'PLACE TRADE',
      steps: [
        { label: 'Order',      log: 'Trade order received' },
        { label: 'Live price', log: 'Current price read from the Redis cache' },
        { label: 'Risk check', log: 'Exposure is within limits' },
        { label: 'Kafka',      log: 'Order queued on the Kafka pipeline' },
        { label: 'Execute',    log: 'Trade executed over WebSocket' },
      ],
      fault: { at: 2, button: 'Exceed exposure limit', log: 'Exposure limit exceeded. Order blocked before it reaches the market' },
    },
  ],
  'OP-IDENTITY': [
    {
      title: 'SINGLE SIGN-ON',
      steps: [
        { label: 'Sign in',    log: 'User signs in from an app' },
        { label: 'OAuth2',     log: 'Identity verified through OAuth2' },
        { label: 'JWT',        log: 'Signed token issued' },
        { label: 'Role check', log: 'Role allows this action' },
        { label: 'Access',     log: 'Access granted' },
      ],
      fault: { at: 3, button: 'Use wrong role', log: 'Role lacks permission. Access denied' },
    },
  ],
  'OP-NOTIFHUB': [
    {
      title: 'SEND NOTIFICATION',
      steps: [
        { label: 'Service',  log: 'A platform service asks for a notification' },
        { label: 'BullMQ',   log: 'Job added to the queue' },
        { label: 'Template', log: 'Variables filled into the template' },
        { label: 'Channel',  log: 'Sent by WhatsApp, SMS or AWS SES' },
        { label: 'Tracking', log: 'Delivery status recorded' },
      ],
      fault: { at: 3, button: 'Fail delivery', log: 'Channel failed to deliver. Failure reported', recovery: 'BullMQ retries the job and the message goes out' },
    },
  ],
  'OP-CHAT': [
    {
      title: 'SEND MESSAGE',
      steps: [
        { label: 'Sender',    log: 'Message typed and sent' },
        { label: 'JWT',       log: 'Token is valid' },
        { label: 'Socket.io', log: 'Message received over the live socket' },
        { label: 'MongoDB',   log: 'Message saved to history' },
        { label: 'Friend',    log: 'Message appears on the other screen' },
      ],
      fault: { at: 1, button: 'Use invalid token', log: 'Invalid token. Connection rejected' },
    },
  ],
}
