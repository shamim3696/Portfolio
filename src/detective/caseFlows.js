// Simplified flows for the case file simulations, keyed by case code. Each case has one or more flows.
// fault.at is the index of the step that fails. With `recovery` the flow carries on; without it, it stops there.
export const CASE_FLOWS = {
  'OP-CACHEBOY': [
    {
      title: 'AUTO INVALIDATION',
      steps: [
        { label: 'Cache hit',     log: 'App reads user:1 from cache-boy' },
        { label: 'DB write',      log: 'The row changes in PostgreSQL. The app deletes no cache keys' },
        { label: 'Change stream', log: 'cache-boy reads the change from the WAL' },
        { label: 'Invalidate',    log: 'Entries tagged user:1 are invalidated' },
        { label: 'Fresh read',    log: 'Next read loads the new row' },
      ],
      fault: { at: 2, button: 'Take sync down', log: 'Sync is down. PostgreSQL keeps the change', recovery: 'Sync is back and resumes from its stored position' },
    },
    {
      title: 'CACHE STAMPEDE',
      steps: [
        { label: 'Key expires', log: 'A hot key expires while many clients want it' },
        { label: 'CACHE.GET',   log: 'All of them ask at once' },
        { label: 'One lock',    log: 'One client gets the compute lock, the others wait' },
        { label: 'DB query',    log: 'Only that client queries the database' },
        { label: 'Release all', log: 'Value stored, every waiting client gets it' },
      ],
      fault: { at: 3, button: 'Fail DB query', log: 'Query failed. CACHE.RELEASE gives up the lock', recovery: 'Another client takes the lock and the query succeeds' },
    },
    {
      title: 'JOB QUEUE',
      steps: [
        { label: 'QPUSH',     log: 'Job added to the queue' },
        { label: 'QPOP',      log: 'A worker takes the job' },
        { label: 'In flight', log: 'Job is held until the worker confirms it' },
        { label: 'QACK',      log: 'Worker confirms the job' },
        { label: 'Done',      log: 'Job leaves the queue' },
      ],
      fault: { at: 2, button: 'Crash worker', log: 'Worker crashed. No QACK arrives', recovery: 'Visibility timeout passes, the job is ready again and another worker takes it' },
    },
  ],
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
  'OP-DEFINITYX': [
    {
      title: 'SUBMIT LEAD',
      steps: [
        { label: 'Visitor',    log: 'Visitor asks about tokenization on the website' },
        { label: 'Nginx',      log: 'HTTPS request passes the Nginx reverse proxy' },
        { label: 'NestJS',     log: 'API checks the submitted details' },
        { label: 'PostgreSQL', log: 'Lead saved through Prisma' },
        { label: 'Lead',       log: 'Lead is ready for the team to follow up' },
      ],
      fault: { at: 2, button: 'Send invalid details', log: 'Details are not valid. No lead is saved' },
    },
    {
      title: 'CACHED REQUEST',
      steps: [
        { label: 'Page',     log: 'Website asks the API for data' },
        { label: 'Nginx',    log: 'Request passes the Nginx reverse proxy' },
        { label: 'Cache',    log: 'Data was requested before, so no database query is needed' },
        { label: 'Response', log: 'Page gets its data' },
      ],
      fault: { at: 2, button: 'Clear cache', log: 'Cache is empty', recovery: 'Data loaded from PostgreSQL and cached again' },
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
