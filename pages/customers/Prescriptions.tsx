import React, { useState, useContext, useMemo } from 'react';
import Card from '../../components/common/Card';
import { DataContext } from '../../context/DataContext';
import { Prescription, PrescribedMedicine, AIParsedPrescription } from '../../types';
import Icon from '../../components/Icon';
import PrescriptionScannerModal from '../../components/customers/PrescriptionScannerModal';
import Tooltip from '../../components/common/Tooltip';
import { GoogleGenAI } from '@google/genai';
import { useNotification } from '../../context/NotificationContext';

const Prescriptions: React.FC = () => {
    const { prescriptions, customers, products: medicines, addPrescription } = useContext(DataContext);
    const { addNotification } = useNotification();
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedPrescription, setSelectedPrescription] = useState<Prescription | null>(null);
    const [isCreating, setIsCreating] = useState(false);
    const [isParsing, setIsParsing] = useState(false);

    const [isScannerOpen, setIsScannerOpen] = useState(false);
    const [isImageViewerOpen, setIsImageViewerOpen] = useState(false);
    const [viewingImage, setViewingImage] = useState<string | null>(null);

    const initialMedState: Omit<PrescribedMedicine, 'id' | 'medicineName' | 'variationName'> = {
        medicineId: '', variationId: '', dosage: '', frequency: '', duration: '', quantity: 1
    };
    
    const initialFormState: Omit<Prescription, 'id'|'customerName'|'status'|'medicines'> & { medicines: Omit<PrescribedMedicine, 'id'|'medicineName'|'variationName'>[]} = {
        customerId: '', doctorName: '', date: new Date().toISOString().split('T')[0], medicines: [initialMedState], refillsAllowed: 0, imageUrl: ''
    };
    const [formState, setFormState] = useState(initialFormState);
    
    const allVariations = useMemo(() => {
        return medicines.flatMap(p => 
            p.variations.map(v => ({...v, medicineId: p.id, medicineName: p.name}))
        );
    }, [medicines]);

    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormState(prev => ({ ...prev, [name]: value }));
    };

    const handleMedicineChange = (index: number, field: keyof typeof initialMedState, value: string) => {
        const newMedicines = [...formState.medicines];
        const med = newMedicines[index];
        
        if (field === 'quantity') {
            (med as any)[field] = parseInt(value, 10) || 1;
        } else {
           (med as any)[field] = value;
        }
        
        if (field === 'variationId') {
            const variation = allVariations.find(v => v.id === value);
            if (variation) {
                med.medicineId = variation.medicineId;
            }
        }
        setFormState(prev => ({...prev, medicines: newMedicines}));
    };
    
    const addMedicine = () => {
        setFormState(prev => ({...prev, medicines: [...prev.medicines, initialMedState]}));
    };
    
    const removeMedicine = (index: number) => {
        setFormState(prev => ({...prev, medicines: prev.medicines.filter((_, i) => i !== index)}));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const finalMedicines: PrescribedMedicine[] = formState.medicines.map((med, i) => {
            const variation = allVariations.find(v => v.id === med.variationId);
            return {
                ...med,
                id: `med-${Date.now()}-${i}`,
                medicineName: variation?.medicineName || 'N/A',
                variationName: variation?.name || 'N/A'
            }
        }).filter(m => m.variationId); // Only include items where a medicine was selected

        if(finalMedicines.length === 0) {
            addNotification('Please add at least one valid medicine to the prescription.', 'error');
            return;
        }

        const customer = customers.find(c => c.id === formState.customerId);
        if (!customer) {
            addNotification('A valid customer must be selected.', 'error');
            return;
        }

        addPrescription({
            ...formState, 
            medicines: finalMedicines,
            customerName: customer.name,
            status: 'Active',
        });
        setFormState(initialFormState);
        setIsCreating(false);
        addNotification('Prescription saved successfully!', 'success');
    };

    const filteredPrescriptions = useMemo(() => {
        return prescriptions.filter(p => 
            p.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.doctorName.toLowerCase().includes(searchTerm.toLowerCase())
        ).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [prescriptions, searchTerm]);

    const startNewPrescription = () => {
        setSelectedPrescription(null);
        setFormState(initialFormState);
        setIsCreating(true);
    };
    
    const viewPrescription = (p: Prescription) => {
        setIsCreating(false);
        setSelectedPrescription(p);
    }

    const handleImageAnalysisAndPrefill = async (base64Image: string) => {
        setFormState(prev => ({ ...prev, imageUrl: base64Image }));
        setIsParsing(true);
        addNotification('AI is analyzing the prescription...', 'info');

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const imagePart = { inlineData: { mimeType: 'image/jpeg', data: base64Image.split(',')[1] } };
            
            const systemInstruction = `You are an OCR assistant for a pharmacy. Extract the patient name, doctor name, and all prescribed medicines from the image. For each medicine, find its name, dosage, frequency, duration, and quantity. Provide the output ONLY as a valid JSON object with this structure: { "patientName": string, "doctorName": string, "medicines": [{ "name": string, "dosage": string, "frequency": string, "duration": string, "quantity": number }] }. If you cannot determine a value, use null.`;
            
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: { parts: [imagePart] },
                config: {
                    systemInstruction,
                    responseMimeType: 'application/json'
                }
            });
            
            const parsedData = JSON.parse(response.text) as AIParsedPrescription;
            
            // Pre-fill form state
            const matchedCustomer = customers.find(c => c.name.toLowerCase().includes(parsedData.patientName.toLowerCase()));
            
            const newMedicines = parsedData.medicines.map(med => {
                const medNameLower = med.name.toLowerCase();
                const matchedVariation = allVariations.find(v => 
                    v.medicineName.toLowerCase().includes(medNameLower) || 
                    medNameLower.includes(v.medicineName.toLowerCase())
                );
                return {
                    medicineId: matchedVariation?.medicineId || '',
                    variationId: matchedVariation?.id || '',
                    dosage: med.dosage || '',
                    frequency: med.frequency || '',
                    duration: med.duration || '',
                    quantity: med.quantity || 1,
                };
            });

            setFormState(prev => ({
                ...prev,
                customerId: matchedCustomer?.id || '',
                doctorName: parsedData.doctorName || '',
                medicines: newMedicines.length > 0 ? newMedicines : [initialMedState],
            }));

            addNotification('AI analysis complete! Please review the pre-filled data.', 'success');

        } catch (err) {
            console.error("AI Prescription Parsing Error:", err);
            addNotification('AI analysis failed. Please enter the details manually.', 'error');
        } finally {
            setIsParsing(false);
        }
    };

    const handleViewImage = (imageUrl: string) => {
        setViewingImage(imageUrl);
        setIsImageViewerOpen(true);
    };

    return (
        <>
            <div className="space-y-6">
                <header>
                    <h1 className="text-3xl font-bold">Prescription Management</h1>
                    <p className="mt-1 text-secondary">
                        Upload, manage, and track customer prescriptions.
                    </p>
                </header>
                
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-1">
                        <Card>
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-xl font-semibold">All Prescriptions</h2>
                                <button onClick={startNewPrescription} className="btn btn-primary !text-sm">
                                    <Icon className="w-4 h-4"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" /></svg></Icon>
                                    <span>New</span>
                                </button>
                            </div>
                            <input type="text" placeholder="Search by patient or doctor..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="form-input mb-4" />
                            <div className="space-y-2 max-h-[60vh] overflow-y-auto">
                                {filteredPrescriptions.map(p => (
                                    <div key={p.id} onClick={() => viewPrescription(p)} className={`p-3 rounded-lg cursor-pointer border-l-4 ${selectedPrescription?.id === p.id ? 'bg-primary/10 border-primary' : 'bg-subtle border-border hover:border-primary/50'}`}>
                                        <div className="flex justify-between items-center">
                                            <p className="font-semibold">{p.customerName}</p>
                                            {p.imageUrl && <Tooltip text="Image Attached"><Icon className="w-5 h-5 text-secondary"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M1 5.25A2.25 2.25 0 013.25 3h13.5A2.25 2.25 0 0119 5.25v9.5A2.25 2.25 0 0116.75 17H3.25A2.25 2.25 0 011 14.75v-9.5zm1.5 5.81v3.69c0 .414.336.75.75.75h13.5a.75.75 0 00.75-.75v-3.69l-2.6-2.6a.75.75 0 00-1.06 0l-2.22 2.22a.75.75 0 01-1.06 0l-2.22-2.22a.75.75 0 00-1.06 0l-2.6 2.6zM2.5 5.25c0-.414.336-.75.75-.75h13.5a.75.75 0 01.75.75v3.69l-2.6-2.6a.75.75 0 00-1.06 0l-2.22 2.22a.75.75 0 01-1.06 0l-2.22-2.22a.75.75 0 00-1.06 0l-2.6 2.6V5.25z" clipRule="evenodd" /></svg></Icon></Tooltip>}
                                        </div>
                                        <p className="text-sm text-secondary">Dr. {p.doctorName} - {new Date(p.date).toLocaleDateString()}</p>
                                    </div>
                                ))}
                            </div>
                        </Card>
                    </div>
                    <div className="lg:col-span-2">
                        <Card>
                            {isCreating && (
                                <form onSubmit={handleSubmit} className="space-y-4">
                                <h2 className="text-xl font-semibold border-b border-border pb-2 mb-4">New Prescription</h2>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="md:col-span-2">
                                        <label className="text-sm font-medium">Customer</label>
                                        <select name="customerId" value={formState.customerId} onChange={handleFormChange} required className="form-select">
                                            <option value="">Select Customer</option>
                                            {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium">Date</label>
                                        <input type="date" name="date" value={formState.date} onChange={handleFormChange} className="form-input"/>
                                    </div>
                                </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                        <label className="text-sm font-medium">Doctor's Name</label>
                                        <input type="text" name="doctorName" value={formState.doctorName} onChange={handleFormChange} required className="form-input"/>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium">Refills Allowed</label>
                                        <input type="number" name="refillsAllowed" value={formState.refillsAllowed} onChange={handleFormChange} className="form-input"/>
                                    </div>
                                    </div>
                                    
                                    <div className="pt-4 border-t border-border">
                                        <label className="text-sm font-medium">Prescription Image</label>
                                        <div className="mt-1 flex items-center gap-4">
                                            {formState.imageUrl ? (
                                                <div className="relative">
                                                    <img src={formState.imageUrl} alt="Prescription" className="w-24 h-24 object-cover rounded-lg border border-border" />
                                                    <button type="button" onClick={() => setFormState(p => ({...p, imageUrl: ''}))} className="absolute -top-2 -right-2 btn btn-danger !p-1 !rounded-full"><Icon className="w-3 h-3">X</Icon></button>
                                                </div>
                                            ) : (
                                                <div className="w-24 h-24 bg-subtle rounded-lg flex items-center justify-center text-secondary">No Image</div>
                                            )}
                                            <button type="button" onClick={() => setIsScannerOpen(true)} disabled={isParsing} className="btn btn-secondary flex items-center gap-2">
                                                {isParsing ? <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> : <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M1 8a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 018.07 3h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0016.07 6H17a2 2 0 012 2v7a2 2 0 01-2 2H3a2 2 0 01-2-2V8zm13.5 3a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z" clipRule="evenodd" /></svg></Icon>}
                                                <span>{isParsing ? 'Analyzing...' : 'Scan & Analyze'}</span>
                                            </button>
                                        </div>
                                    </div>
                                    
                                    <h3 className="font-semibold pt-4 border-t border-border">Medicines</h3>
                                    {formState.medicines.map((med, index) => (
                                        <div key={index} className="grid grid-cols-12 gap-2 p-2 border border-border rounded-md items-center">
                                            <select value={med.variationId} onChange={e => handleMedicineChange(index, 'variationId', e.target.value)} required className="col-span-12 md:col-span-4 form-select !text-sm">
                                                <option value="">Select Medicine</option>
                                                {medicines.map(p => (
                                                    <optgroup label={p.name} key={p.id}>
                                                        {p.variations.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
                                                    </optgroup>
                                                ))}
                                            </select>
                                            <input type="text" value={med.dosage} onChange={e => handleMedicineChange(index, 'dosage', e.target.value)} placeholder="Dosage" className="col-span-6 md:col-span-2 form-input !text-sm"/>
                                            <input type="text" value={med.frequency} onChange={e => handleMedicineChange(index, 'frequency', e.target.value)} placeholder="Frequency" className="col-span-6 md:col-span-2 form-input !text-sm"/>
                                            <input type="text" value={med.duration} onChange={e => handleMedicineChange(index, 'duration', e.target.value)} placeholder="Duration" className="col-span-6 md:col-span-2 form-input !text-sm"/>
                                            <input type="number" value={med.quantity} onChange={e => handleMedicineChange(index, 'quantity', e.target.value)} placeholder="Qty" min="1" className="col-span-4 md:col-span-1 form-input !text-sm"/>
                                            
                                            {formState.medicines.length > 1 && <button type="button" onClick={() => removeMedicine(index)} className="col-span-2 md:col-span-1 text-danger flex justify-center items-center">X</button>}
                                        </div>
                                    ))}
                                    <button type="button" onClick={addMedicine} className="text-sm font-medium text-primary hover:underline">+ Add another medicine</button>
                                    
                                    <div className="flex justify-end space-x-2 pt-4 border-t border-border">
                                        <button type="button" onClick={() => setIsCreating(false)} className="btn btn-secondary">Cancel</button>
                                        <button type="submit" className="btn btn-primary">Save Prescription</button>
                                    </div>
                                </form>
                            )}
                            {selectedPrescription && !isCreating && (
                                <div className="space-y-4">
                                    <h2 className="text-xl font-semibold border-b border-border pb-2 mb-4">Prescription Details</h2>
                                    <p><strong>Patient:</strong> {selectedPrescription.customerName}</p>
                                    <p><strong>Doctor:</strong> {selectedPrescription.doctorName}</p>
                                    <p><strong>Date:</strong> {new Date(selectedPrescription.date).toLocaleDateString()}</p>
                                    
                                    {selectedPrescription.imageUrl && (
                                        <div className="pt-2">
                                            <p className="font-semibold text-sm mb-1">Attached Image</p>
                                            <img 
                                                src={selectedPrescription.imageUrl} 
                                                alt="Prescription" 
                                                className="w-32 h-32 object-cover rounded-lg border border-border cursor-pointer"
                                                onClick={() => handleViewImage(selectedPrescription.imageUrl!)}
                                            />
                                        </div>
                                    )}

                                    <h3 className="font-semibold pt-4 border-t border-border">Medicines</h3>
                                    <ul className="list-disc pl-5 space-y-1">
                                        {selectedPrescription.medicines.map(med => (
                                            <li key={med.id} className="text-sm text-secondary">
                                                <strong>{med.medicineName} ({med.variationName})</strong> [Qty: {med.quantity}]: {med.dosage}, {med.frequency}, for {med.duration}.
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                            {!isCreating && !selectedPrescription && (
                                <div className="text-center py-20 text-secondary">
                                    <p>Select a prescription from the list to view details.</p>
                                    <p>Or click 'New' to add a new prescription.</p>
                                </div>
                            )}
                        </Card>
                    </div>
                </div>
            </div>
            <PrescriptionScannerModal 
                isOpen={isScannerOpen}
                onClose={() => setIsScannerOpen(false)}
                onCaptureSuccess={handleImageAnalysisAndPrefill}
            />
            {isImageViewerOpen && viewingImage && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setIsImageViewerOpen(false)}>
                    <button className="absolute top-4 right-4 p-2 rounded-full bg-black/30 text-white hover:bg-black/50" aria-label="Close image viewer">
                      <Icon className="w-6 h-6"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg></Icon>
                    </button>
                    <img src={viewingImage} alt="Prescription" className="max-w-full max-h-full object-contain rounded-lg" />
                </div>
            )}
        </>
    );
};

export default Prescriptions;