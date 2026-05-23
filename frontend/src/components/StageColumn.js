import React from 'react';
import { Col, Card } from 'react-bootstrap';
import { Droppable } from 'react-beautiful-dnd';
import CandidateCard from './CandidateCard';

const StageColumn = ({ stage, index, onCardClick }) => (
    <Col md={3}>
        <Droppable droppableId={`${index}`}>
            {(provided) => (
                <Card
                    className="mb-4"
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    data-testid={`kanban-column-${stage.id}`}
                >
                    <Card.Header
                        className="text-center"
                        data-testid={`kanban-column-title-${stage.id}`}
                    >
                        {stage.title}
                    </Card.Header>
                    <Card.Body data-testid={`kanban-column-body-${stage.id}`}>
                        {stage.candidates.map((candidate, idx) => (
                            <CandidateCard key={candidate.id} candidate={candidate} index={idx} onClick={onCardClick} />
                        ))}
                        {provided.placeholder}
                    </Card.Body>
                </Card>
            )}
        </Droppable>
    </Col>
);

export default StageColumn;
