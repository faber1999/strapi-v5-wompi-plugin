import controller from './controller';
import transactionController from './transaction-controller';
import webhookController from './webhook-controller';

export default {
  controller,
  'transaction-controller': transactionController,
  'webhook-controller': webhookController,
};
