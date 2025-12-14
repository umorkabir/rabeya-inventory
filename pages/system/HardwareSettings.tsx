import React from 'react';
import Card from '../../components/common/Card';
import PageHeader from '../../components/common/PageHeader';
import { useHardware } from '../../context/HardwareContext';
import Icon from '../../components/Icon';

const HardwareSettings: React.FC = () => {
    const { printerPort, connectPrinter, disconnectPrinter } = useHardware();

    const isPrinterConnected = !!printerPort;

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            <PageHeader 
                title="Hardware Settings"
                description="Manage connections to your physical hardware like receipt printers."
            />

            <Card className="p-6">
                <h2 className="text-xl font-semibold mb-4 border-b pb-2 dark:border-slate-700">Thermal Receipt Printer</h2>
                
                <div className="p-4 bg-subtle rounded-lg flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <Icon className={`w-8 h-8 ${isPrinterConnected ? 'text-accent' : 'text-danger'}`}>
                            {isPrinterConnected ? (
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" /></svg>
                            ) : (
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clipRule="evenodd" /></svg>
                            )}
                        </Icon>
                        <div>
                            <p className="font-semibold">Printer Status</p>
                            <p className={`text-sm font-bold ${isPrinterConnected ? 'text-accent' : 'text-danger'}`}>
                                {isPrinterConnected ? 'Connected' : 'Not Connected'}
                            </p>
                        </div>
                    </div>
                    {isPrinterConnected ? (
                        <button onClick={disconnectPrinter} className="btn btn-danger w-full sm:w-auto">Disconnect Printer</button>
                    ) : (
                        <button onClick={connectPrinter} className="btn btn-primary w-full sm:w-auto">Connect Printer</button>
                    )}
                </div>

                <div className="mt-6 prose prose-sm dark:prose-invert text-secondary">
                    <p>To print receipts directly to a thermal printer without a print dialog, you can use the Web Serial API.</p>
                    <ul>
                        <li>This feature is supported in browsers like <strong>Google Chrome</strong> and <strong>Microsoft Edge</strong>.</li>
                        <li>Your printer must be connected to your computer via <strong>USB</strong>.</li>
                        <li>Click "Connect Printer" and select the correct serial port for your device from the browser prompt.</li>
                    </ul>
                </div>
            </Card>
        </div>
    );
};

export default HardwareSettings;