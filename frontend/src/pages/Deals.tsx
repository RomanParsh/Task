import React, { useState } from 'react';
import HeaderAuthorized from '../components/layout/Headers/HeaderAuthorized';
import { DragDropContext, type DropResult } from '@hello-pangea/dnd';
import LeadCardContainer, {
    type Lead,
} from '../components/Leads/LeadCardContainer';

const initialLeads: { [key: string]: Lead[] } = {
    'stage-0': [
        {
            id: 'lead-1',
            leadNumber: 'Лид №1',
            clientName: 'Иван Иванов',
            company: 'ООО Компания',
            timeAgo: '20 минут назад',
            price: '0 ₽',
            services: [],
            comment: '',
        },
        {
            id: 'lead-2',
            leadNumber: 'Лид №2',
            clientName: 'Петр Петров',
            company: 'ООО Бизнес',
            timeAgo: '1 час назад',
            price: '0 ₽',
            services: [],
            comment: '',
        },
        {
            id: 'lead-3',
            leadNumber: 'Лид №3',
            clientName: 'Мария Сидорова',
            company: 'ИП Сидорова',
            timeAgo: '2 часа назад',
            price: '0 ₽',
            services: [],
            comment: '',
        },
    ],
    'stage-1': [
        {
            id: 'lead-4',
            leadNumber: 'Лид №4',
            clientName: 'Алексей Смирнов',
            company: 'ООО Технологии',
            timeAgo: '3 часа назад',
            price: '50000 ₽',
            services: ['Консультация', 'Разработка'],
            comment: 'Клиент заинтересован в долгосрочном сотрудничестве',
        },
    ],
    'stage-2': [
        {
            id: 'lead-5',
            leadNumber: 'Лид №5',
            clientName: 'Елена Кузнецова',
            company: 'ООО Прогресс',
            timeAgo: '5 часов назад',
            price: '75000 ₽',
            services: ['Поддержка', 'Обучение'],
            comment: 'Требуется срочное решение',
        },
    ],
};

const Deals: React.FC = () => {
    const [leads, setLeads] = useState(initialLeads);

    const onDragEnd = (result: DropResult) => {
        const { source, destination } = result;

        if (!destination) return;

        if (
            source.droppableId === destination.droppableId &&
            source.index === destination.index
        ) {
            return;
        }

        const sourceStage = leads[source.droppableId];
        const destStage = leads[destination.droppableId];
        const [movedLead] = sourceStage.splice(source.index, 1);

        if (source.droppableId === destination.droppableId) {
            sourceStage.splice(destination.index, 0, movedLead);
            setLeads({ ...leads, [source.droppableId]: sourceStage });
        } else {
            destStage.splice(destination.index, 0, movedLead);
            setLeads({
                ...leads,
                [source.droppableId]: sourceStage,
                [destination.droppableId]: destStage,
            });
        }
    };

    const handleAddLead = (stageId: string) => {
        const newLead: Lead = {
            id: `lead-${Date.now()}`,
            leadNumber: `Лид №${Object.values(leads).flat().length + 1}`,
            clientName: 'Новый Клиент',
            company: 'ООО Новая компания',
            timeAgo: 'только что',
            price: '0 ₽',
            services: [],
            comment: '',
        };

        setLeads({
            ...leads,
            [stageId]: [...leads[stageId], newLead],
        });
    };

    const handleUpdateLead = (updatedLead: Lead) => {
        const updatedLeads = { ...leads };

        for (const stageId in updatedLeads) {
            const leadIndex = updatedLeads[stageId].findIndex(
                (lead) => lead.id === updatedLead.id,
            );
            if (leadIndex !== -1) {
                updatedLeads[stageId][leadIndex] = updatedLead;
                setLeads(updatedLeads);
                break;
            }
        }
    };

    return (
        <div className="min-h-screen">
            <HeaderAuthorized />

            {/* Main Content */}
            <main className="px-6 py-4">
                <DragDropContext onDragEnd={onDragEnd}>
                    <div className="flex gap-4 overflow-x-auto pb-4">
                        <LeadCardContainer
                            stageId="stage-0"
                            stageTitle="Этап 0"
                            leads={leads['stage-0']}
                            onAddLead={() => handleAddLead('stage-0')}
                            onUpdateLead={handleUpdateLead}
                        />
                        <LeadCardContainer
                            stageId="stage-1"
                            stageTitle="Этап 1"
                            leads={leads['stage-1']}
                            onAddLead={() => handleAddLead('stage-1')}
                            onUpdateLead={handleUpdateLead}
                        />
                        <LeadCardContainer
                            stageId="stage-2"
                            stageTitle="Этап 2"
                            leads={leads['stage-2']}
                            onAddLead={() => handleAddLead('stage-2')}
                            onUpdateLead={handleUpdateLead}
                        />
                    </div>
                </DragDropContext>
            </main>
        </div>
    );
};

export default Deals;
