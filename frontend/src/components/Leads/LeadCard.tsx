import React, { useState } from 'react';
import { Draggable } from '@hello-pangea/dnd';
import type { Lead } from './LeadCardContainer';
import LeadEditModal from './LeadEditModal';

interface LeadCardProps {
    lead: Lead;
    index: number;
    onUpdate: (updatedLead: Lead) => void;
}

const LeadCard: React.FC<LeadCardProps> = ({ lead, index, onUpdate }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);

    return (
        <>
            <Draggable draggableId={lead.id} index={index}>
                {(provided, snapshot) => (
                    <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        className={`mb-3 rounded-xl bg-blue-100/50 p-3 ${
                            snapshot.isDragging ? 'shadow-lg' : ''
                        }`}
                    >
                        <div className="mb-2 flex items-start justify-between">
                            <span className="text-xs text-gray-600">
                                {lead.leadNumber}
                            </span>
                            <div className="text-right">
                                <div className="text-sm font-semibold text-blue-600">
                                    {lead.clientName}
                                </div>
                                <div className="text-[10px] text-gray-500">
                                    {lead.company}
                                </div>
                                <div className="text-[10px] text-gray-400">
                                    {lead.timeAgo}
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="text-xl font-bold text-gray-800">
                                {lead.price}
                            </div>
                        </div>

                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="mt-2 text-xs text-gray-600 hover:text-gray-800"
                        >
                            Подробнее &gt;
                        </button>
                    </div>
                )}
            </Draggable>

            <LeadEditModal
                lead={lead}
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={onUpdate}
            />
        </>
    );
};

export default LeadCard;
