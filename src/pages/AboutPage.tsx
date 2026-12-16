import React from 'react';
import { Link } from 'react-router-dom';
import { Activity, BookOpen, Compass, Cpu, FlaskConical, Layers, Radio, Sparkles } from 'lucide-react';
import { Badge, Card } from '../components/ui';

export const AboutPage: React.FC = () => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem', maxWidth: 980, margin: '0 auto' }}>
      {/* Hero Product Introduction */}
      <Card>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '1.25rem' }}>
          <img src="/icons/mr-quant.svg" alt="Mr. Quant emblem" style={{ width: 68, height: 68 }} />
          <div style={{ flex: '1 1 360px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.35rem' }}>
              <Badge tone="accent">MR. QUANT</Badge>
              <Badge>THE LAB ASSISTANT</Badge>
            </div>
            <h1 style={{ marginBottom: '0.35rem' }}>An Interactive Engineering Laboratory</h1>
            <p style={{ fontSize: '0.95rem', marginBottom: '0.5rem' }}>
              Mr. Quant is an independently developed virtual laboratory platform designed to make Electronics and Communication Engineering more interactive and accessible.
            </p>
            <p style={{ fontSize: '0.95rem' }}>
              The platform brings together educational experiments, practical concepts, and browser-based engineering simulations.
            </p>
          </div>
        </div>
      </Card>

      {/* Creator & Story */}
      <div className="mq-grid-2">
        <Card>
          <div className="mq-card-header">
            <h2>About the Creator</h2>
            <Badge tone="accent">Independent Project</Badge>
          </div>
          <div style={{ marginBottom: '0.85rem' }}>
            <div style={{ fontSize: '1.15rem', fontWeight: 700, letterSpacing: '0.08em', color: 'var(--text-primary)' }}>
              KHIZAR SHAIK
            </div>
            <div style={{ fontSize: '0.88rem', color: 'var(--accent-secondary)', fontWeight: 500, marginTop: '0.2rem' }}>
              Diploma Student
            </div>
            <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              Electronics &amp; Communication Engineering
            </div>
          </div>
          <div style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.45rem' }}>
            An electronics enthusiast interested in:
          </div>
          <ul style={{ margin: 0, paddingLeft: '1.25rem', color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.7 }}>
            <li>Robotics</li>
            <li>Embedded Systems</li>
            <li>Electronics</li>
            <li>Programming</li>
            <li>Engineering innovation</li>
          </ul>
        </Card>

        <Card>
          <div className="mq-card-header">
            <h2>The Story</h2>
            <Sparkles size={17} style={{ color: 'var(--accent-secondary)' }} />
          </div>
          <p style={{ fontSize: '0.92rem' }}>
            Mr. Quant started with a simple idea:
          </p>
          <p style={{ fontSize: '0.94rem', color: 'var(--text-primary)', fontWeight: 500 }}>
            Engineering should not remain limited to textbooks and theoretical explanations.
          </p>
          <p style={{ fontSize: '0.92rem' }}>
            Students should have opportunities to explore circuits, understand microcontrollers, experiment with sensors, and visualize digital logic through interactive tools.
          </p>
          <p style={{ fontSize: '0.92rem' }}>
            This project aims to bring those experiences into one accessible digital laboratory.
          </p>
        </Card>
      </div>

      {/* Platform Capabilities */}
      <Card>
        <div className="mq-card-header">
          <h2>Platform Capabilities</h2>
          <Badge>60 Syllabus Experiments</Badge>
        </div>
        <div className="mq-grid-auto">
          <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start' }}>
            <Activity size={18} style={{ color: 'var(--accent-secondary)', flexShrink: 0, marginTop: 2 }} />
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Electronic Circuits Laboratory</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>16 diode, op-amp, 555 timer, and PSpice-style transient experiments.</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start' }}>
            <Cpu size={18} style={{ color: 'var(--accent-primary)', flexShrink: 0, marginTop: 2 }} />
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Microcontroller and Interfacing Laboratory</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>16 experiments with an 8051 CPU/RAM interpreter and interfacing benches.</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start' }}>
            <Radio size={18} style={{ color: 'var(--pass-text)', flexShrink: 0, marginTop: 2 }} />
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>IoT and Sensors Laboratory</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>13 ESP8266 NodeMCU, sensor, actuator, and local web server simulations.</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start' }}>
            <Layers size={18} style={{ color: 'var(--warn-text)', flexShrink: 0, marginTop: 2 }} />
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Verilog HDL Laboratory</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>15 digital logic experiments with a 4-state Verilog-2001 simulator.</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start' }}>
            <FlaskConical size={18} style={{ color: 'var(--accent-secondary)', flexShrink: 0, marginTop: 2 }} />
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Interactive Engineering Simulations</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Dual-trace CRO, logic-analyzer waveforms, and VCD export offline.</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start' }}>
            <BookOpen size={18} style={{ color: 'var(--accent-primary)', flexShrink: 0, marginTop: 2 }} />
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Educational Experiment Guides</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Aim, apparatus, step-by-step wiring, print-ready records, and viva Q&amp;A.</div>
            </div>
          </div>
        </div>
      </Card>

      {/* Mission & Closing */}
      <Card>
        <div className="mq-card-header">
          <h2 style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
            <Compass size={18} style={{ color: 'var(--accent-secondary)' }} /> Mission
          </h2>
        </div>
        <p style={{ fontSize: '0.98rem', color: 'var(--text-primary)', marginBottom: '1rem' }}>
          To make engineering education more interactive, accessible, and enjoyable through practical digital experiences.
        </p>
        <div
          style={{
            borderTop: '1px solid var(--border-color)',
            paddingTop: '0.9rem',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.75rem'
          }}
        >
          <div>
            <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>Designed and developed by Khizar Shaik.</div>
            <div style={{ fontSize: '0.84rem', color: 'var(--accent-secondary)' }}>
              Built with curiosity. Driven by innovation.
            </div>
          </div>
          <Link to="/experiments" className="mq-btn mq-btn-primary mq-btn-sm">
            Explore Experiments &rarr;
          </Link>
        </div>
      </Card>
    </div>
  );
};
