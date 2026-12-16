import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
    plugins: [react()],
    build: {
        outDir: 'dist',
        sourcemap: false,
        rollupOptions: {
            output: {
                manualChunks: {
                    vendor: ['react', 'react-dom', 'react-router-dom', 'lucide-react'],
                    circuits: ['./src/engines/circuits/index.ts'],
                    mcu8051: ['./src/engines/mcu8051/index.ts'],
                    iot: ['./src/engines/iot/index.ts'],
                    verilog: ['./src/engines/verilog/index.ts']
                }
            }
        }
    }
});
