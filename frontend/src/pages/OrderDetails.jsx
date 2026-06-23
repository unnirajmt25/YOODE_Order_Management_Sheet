import { useAppContext } from '../context/AppContext';
import { DesignerOrderDetails } from './DesignerOrderDetails';
import { QAOrderDetails } from './QAOrderDetails';

export const OrderDetails = () => {
  const { currentUser } = useAppContext();
  const role = currentUser?.role?.toUpperCase();

  if (role === 'DESIGNER') return <DesignerOrderDetails />;
  if (role === 'QA') return <QAOrderDetails />;

  // CSR / ADMIN fall through to designer view (read-only action still visible)
  return <DesignerOrderDetails />;
};

export default OrderDetails;
