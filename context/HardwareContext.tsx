import React, { createContext, useState, ReactNode, useContext, useCallback } from 'react';
import { useNotification } from './NotificationContext';

// This type is not yet part of the standard TypeScript DOM library.
interface SerialPort extends EventTarget {
  open(options: { baudRate: number }): Promise<void>;
  close(): Promise<void>;
  readonly readable: ReadableStream<Uint8Array>;
  readonly writable: WritableStream<Uint8Array>;
}

interface HardwareContextType {
  printerPort: SerialPort | null;
  connectPrinter: () => Promise<void>;
  disconnectPrinter: () => Promise<void>;
}

export const HardwareContext = createContext<HardwareContextType>({} as HardwareContextType);

export const HardwareProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [printerPort, setPrinterPort] = useState<SerialPort | null>(null);
    const { addNotification } = useNotification();

    const connectPrinter = useCallback(async () => {
        if (!('serial' in navigator)) {
            addNotification('Web Serial API not supported in this browser.', 'error');
            return;
        }
        try {
            // @ts-ignore
            const port = await navigator.serial.requestPort();
            await port.open({ baudRate: 9600 });
            setPrinterPort(port);
            addNotification('Receipt printer connected successfully!', 'success');
        } catch (error: any) {
            console.error('Failed to connect to printer:', error);
            if (error.name === 'NotFoundError') {
                addNotification('Printer connection process cancelled by user.', 'info');
            } else {
                addNotification(`Error connecting to printer: ${error.message}`, 'error');
            }
        }
    }, [addNotification]);
    
    const disconnectPrinter = useCallback(async () => {
        if (printerPort) {
            try {
                await printerPort.close();
            } catch (error: any) {
                console.error('Failed to close port:', error);
            }
            setPrinterPort(null);
            addNotification('Printer disconnected.', 'info');
        }
    }, [printerPort, addNotification]);

    return (
        <HardwareContext.Provider value={{ printerPort, connectPrinter, disconnectPrinter }}>
            {children}
        </HardwareContext.Provider>
    );
};

export const useHardware = () => {
    const context = useContext(HardwareContext);
    if (!context) {
        throw new Error('useHardware must be used within a HardwareProvider');
    }
    return context;
};
