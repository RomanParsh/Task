import React from 'react';
import { Droppable } from '@hello-pangea/dnd';
import LeadCard from './LeadCard';

export interface Lead {
    id: string;
    leadNumber: string;
    clientName: string;
    company: string;
    timeAgo: string;
    price: string;
    services: string[];
    comment: string;
}

interface LeadCardContainerProps {
    stageId: string;
    stageTitle: string;
    leads: Lead[];
    onAddLead: () => void;
    onUpdateLead: (updatedLead: Lead) => void;
}

const LeadCardContainer: React.FC<LeadCardContainerProps> = ({
    stageId,
    stageTitle,
    leads,
    onAddLead,
    onUpdateLead,
}) => {
    return (
        <div className="flex h-[calc(100vh-200px)] w-[280px] flex-col rounded-2xl bg-blue-50/30 p-3">
            <div className="mb-3 flex-shrink-0 rounded-xl bg-blue-100/60 px-4 py-2 text-center">
                <h3 className="text-base font-semibold text-blue-600">
                    {stageTitle}
                </h3>
            </div>

            <Droppable droppableId={stageId}>
                {(provided, snapshot) => (
                    <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`scrollbar-thin scrollbar-thumb-blue-300 scrollbar-track-transparent flex-1 overflow-y-auto pr-2 ${
                            snapshot.isDraggingOver
                                ? 'rounded-xl bg-blue-100/20'
                                : ''
                        }`}
                    >
                        {leads.map((lead, index) => (
                            <LeadCard
                                key={lead.id}
                                lead={lead}
                                index={index}
                                onUpdate={onUpdateLead}
                            />
                        ))}
                        {provided.placeholder}
                    </div>
                )}
            </Droppable>

            <button
                onClick={onAddLead}
                className="mt-3 flex w-full flex-shrink-0 items-center justify-center py-2 text-blue-500 transition-colors hover:text-blue-600"
            >
                <svg
                    className="h-6 w-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 4v16m8-8H4"
                    />
                </svg>
            </button>
        </div>
    );
};

export default LeadCardContainer;
