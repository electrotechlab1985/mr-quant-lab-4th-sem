import React from 'react';
import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { EmptyState } from '../components/ui';

export const NotFoundPage: React.FC = () => (
  <EmptyState
    icon={<Compass size={36} />}
    title="404 — Laboratory Route Not Found"
    description="The requested page could not be located in Mr. Quant. Return to the dashboard or browse all 60 syllabus experiments."
    action={
      <div className="mq-btn-group" style={{ justifyContent: 'center' }}>
        <Link to="/" className="mq-btn mq-btn-primary">Return to Dashboard</Link>
        <Link to="/experiments" className="mq-btn">All Experiments</Link>
      </div>
    }
  />
);
