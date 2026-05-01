import React, { useState } from 'react';
import type { Lead } from './LeadCardContainer';

interface LeadEditModalProps {
    lead: Lead;
    isOpen: boolean;
    onClose: () => void;
    onSave: (updatedLead: Lead) => void;
}

const LeadEditModal: React.FC<LeadEditModalProps> = ({
    lead,
    isOpen,
    onClose,
    onSave,
}) => {
    const [formData, setFormData] = useState<Lead>(lead);
    const [newService, setNewService] = useState('');

    if (!isOpen) return null;

    const handleChange = (field: keyof Lead, value: string) => {
        setFormData({ ...formData, [field]: value });
    };

    const handleAddService = () => {
        if (newService.trim()) {
            setFormData({
                ...formData,
                services: [...formData.services, newService.trim()],
            });
            setNewService('');
        }
    };

    const handleRemoveService = (index: number) => {
        setFormData({
            ...formData,
            services: formData.services.filter((_, i) => i !== index),
        });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
        onClose();
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
            onClick={onClose}
        >
            <div
                className="mx-4 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="mb-6 flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-gray-800">
                        Редактировать лид
                    </h2>
                    <button
                        onClick={onClose}
                        className="text-2xl text-gray-500 hover:text-gray-700"
                    >
                        ×
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                            Номер лида
                        </label>
                        <input
                            type="text"
                            value={formData.leadNumber}
                            onChange={(e) =>
                                handleChange('leadNumber', e.target.value)
                            }
                            className="w-full rounded-lg border-0 bg-blue-50 px-4 py-2 focus:ring-2 focus:ring-blue-400 focus:outline-none"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                            Имя клиента
                        </label>
                        <input
                            type="text"
                            value={formData.clientName}
                            onChange={(e) =>
                                handleChange('clientName', e.target.value)
                            }
                            className="w-full rounded-lg border-0 bg-blue-50 px-4 py-2 focus:ring-2 focus:ring-blue-400 focus:outline-none"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                            Компания
                        </label>
                        <input
                            type="text"
                            value={formData.company}
                            onChange={(e) =>
                                handleChange('company', e.target.value)
                            }
                            className="w-full rounded-lg border-0 bg-blue-50 px-4 py-2 focus:ring-2 focus:ring-blue-400 focus:outline-none"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                            Цена
                        </label>
                        <input
                            type="text"
                            value={formData.price}
                            onChange={(e) =>
                                handleChange('price', e.target.value)
                            }
                            className="w-full rounded-lg border-0 bg-blue-50 px-4 py-2 focus:ring-2 focus:ring-blue-400 focus:outline-none"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                            Услуги
                        </label>
                        <div className="space-y-2">
                            {formData.services.map((service, index) => (
                                <div
                                    key={index}
                                    className="flex items-center gap-2"
                                >
                                    <div className="flex-1 rounded-lg bg-blue-100 px-4 py-2 text-gray-700">
                                        {service}
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleRemoveService(index)
                                        }
                                        className="rounded-lg bg-red-100 px-3 py-2 text-red-600 transition-colors hover:bg-red-200"
                                    >
                                        ×
                                    </button>
                                </div>
                            ))}
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={newService}
                                    onChange={(e) =>
                                        setNewService(e.target.value)
                                    }
                                    placeholder="Добавить услугу"
                                    className="flex-1 rounded-lg border-0 bg-blue-50 px-4 py-2 focus:ring-2 focus:ring-blue-400 focus:outline-none"
                                    onKeyPress={(e) =>
                                        e.key === 'Enter' &&
                                        (e.preventDefault(), handleAddService())
                                    }
                                />
                                <button
                                    type="button"
                                    onClick={handleAddService}
                                    className="rounded-lg bg-blue-500 px-4 py-2 text-white transition-colors hover:bg-blue-600"
                                >
                                    +
                                </button>
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                            Комментарий
                        </label>
                        <textarea
                            value={formData.comment}
                            onChange={(e) =>
                                handleChange('comment', e.target.value)
                            }
                            rows={4}
                            className="w-full resize-none rounded-lg border-0 bg-blue-50 px-4 py-2 focus:ring-2 focus:ring-blue-400 focus:outline-none"
                            placeholder="Введите комментарий..."
                        />
                    </div>

                    <div className="flex gap-3 pt-4">
                        <button
                            type="submit"
                            className="flex-1 rounded-lg bg-blue-500 py-3 font-semibold text-white transition-colors hover:bg-blue-600"
                        >
                            Сохранить
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 rounded-lg bg-gray-200 py-3 font-semibold text-gray-700 transition-colors hover:bg-gray-300"
                        >
                            Отмена
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default LeadEditModal;
