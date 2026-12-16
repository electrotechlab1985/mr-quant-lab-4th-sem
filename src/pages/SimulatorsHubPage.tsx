import React from 'react';
import { Link } from 'react-router-dom';
import { Activity, ArrowRight, Cpu, Layers, Radio, Tv } from 'lucide-react';
import { SIMULATOR_TOOLS } from '../services/catalog';
import { Badge, Card } from '../components/ui';

const toolIcon = (id: string) => {
  switch (id) {
    case 'circuits':
      return <Activity size={20} style={{ color: 'var(--accent-secondary)' }} />;
    case 'cro':
      return <Tv size={20} style={{ color: 'var(--pass-text)' }} />;
    case 'mcu8051':
      return <Cpu size={20} style={{ color: 'var(--accent-primary)' }} />;
    case 'iot':
      return <Radio size={20} style={{ color: 'var(--warn-text)' }} />;
    default:
      return <Layers size={20} style={{ color: 'var(--accent-secondary)' }} />;
  }
};

export const SimulatorsHubPage: React.FC = () => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
      <div>
        <h1>Engineering Simulator Workstations</h1>
        <p>Launch dedicated full-screen simulation benches built around each instrument and engine.</p>
      </div>

      <div className="mq-grid-2">
        {SIMULATOR_TOOLS.map((tool) => (
          <Card key={tool.id} interactive>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', height: '100%', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                    {toolIcon(tool.id)}
                    <h3>{tool.name}</h3>
                  </div>
                  <Badge tone="accent">{tool.shortName}</Badge>
                </div>
                <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--accent-secondary)', marginBottom: '0.4rem' }}>
                  {tool.tagline}
                </div>
                <p style={{ fontSize: '0.86rem' }}>{tool.description}</p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                  <strong>Scope:</strong> {tool.supportedScope}
                </div>
                <div>
                  <Link to={`/workstation/${tool.id}`} className="mq-btn mq-btn-sm mq-btn-primary">
                    Launch Workstation <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
