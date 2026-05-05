import { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import {
  DndContext,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import './App.css'

const stageConfig = [
  { stage: 1, title: 'To Do', color: '#FFD700' },
  { stage: 2, title: 'In Progress', color: '#22C55E' },
  { stage: 3, title: 'Review', color: '#3B82F6' },
  { stage: 4, title: 'Done', color: '#EF4444' },
]

const api = axios.create({
  baseURL: 'http://localhost:8080/api/nodes',
})

function DraggableCard({ node, selectedNodeId, setSelectedNodeId }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: node.id,
    data: { stage: node.stage },
  })

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`card ${selectedNodeId === node.id ? 'card-selected' : ''}`}
      onClick={() => setSelectedNodeId(node.id)}
      {...listeners}
      {...attributes}
    >
      {node.lines}
    </div>
  )
}

function StageColumn({ stage, title, color, cards, selectedNodeId, setSelectedNodeId }) {
  const { setNodeRef, isOver } = useDroppable({ id: String(stage) })

  return (
    <section ref={setNodeRef} className={`column ${isOver ? 'column-over' : ''}`} style={{ borderColor: color }}>
      <header className="column-header" style={{ backgroundColor: color, color: '#000000' }}>
        {title}
      </header>
      <div className="column-content">
        {cards.map((node) => (
          <DraggableCard
            key={node.id}
            node={node}
            selectedNodeId={selectedNodeId}
            setSelectedNodeId={setSelectedNodeId}
          />
        ))}
      </div>
    </section>
  )
}

function App() {
  const [nodes, setNodes] = useState([])
  const [textareaValue, setTextareaValue] = useState('')
  const [selectedNodeId, setSelectedNodeId] = useState(null)
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }))

  const groupedNodes = useMemo(
    () =>
      stageConfig.reduce((acc, stage) => {
        acc[stage.stage] = nodes.filter((node) => Number(node.stage) === stage.stage)
        return acc
      }, {}),
    [nodes],
  )

  useEffect(() => {
    const fetchNodes = async () => {
      try {
        const response = await api.get('')
        setNodes(Array.isArray(response.data) ? response.data : [])
      } catch (error) {
        console.error('Failed to fetch nodes:', error)
      }
    }

    fetchNodes()
  }, [])

  useEffect(() => {
    const handleKeyDown = async (event) => {
      if (event.key !== 'Backspace' && event.key !== 'Delete') {
        return
      }

      const target = event.target
      const isTypingField =
        target instanceof HTMLElement &&
        (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT' || target.isContentEditable)

      if (isTypingField || !selectedNodeId) {
        return
      }

      event.preventDefault()
      const snapshot = nodes
      setNodes((currentNodes) => currentNodes.filter((node) => node.id !== selectedNodeId))
      setSelectedNodeId(null)

      try {
        await api.delete(`/${selectedNodeId}`)
      } catch (error) {
        console.error('Failed to delete node:', error)
        setNodes(snapshot)
        setSelectedNodeId(selectedNodeId)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [nodes, selectedNodeId])

  const handleSubmit = async (event) => {
    event.preventDefault()
    const trimmed = textareaValue.trim()
    if (!trimmed) {
      return
    }

    try {
      const response = await api.post('', { lines: trimmed })
      setNodes((previous) => [response.data, ...previous])
      setTextareaValue('')
    } catch (error) {
      console.error('Failed to create node:', error)
    }
  }

  const handleDragEnd = async (event) => {
    const { active, over } = event
    if (!over) {
      return
    }

    const targetStage = Number(over.id)
    const sourceStage = Number(active.data.current?.stage)
    if (!targetStage || sourceStage === targetStage) {
      return
    }

    const previousNodes = nodes
    setNodes((currentNodes) =>
      currentNodes.map((node) =>
        node.id === active.id ? { ...node, stage: targetStage } : node,
      ),
    )

    try {
      await api.patch(`/${active.id}/stage`, { stage: targetStage })
    } catch (error) {
      console.error('Failed to update stage:', error)
      setNodes(previousNodes)
    }
  }

  return (
    <main className="app-shell">
      <h1 className="app-title">The Interactive Kanban Board</h1>

      <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
        <section className="board-grid">
          {stageConfig.map(({ stage, title, color }) => (
            <StageColumn
              key={stage}
              stage={stage}
              title={title}
              color={color}
              cards={groupedNodes[stage] || []}
              selectedNodeId={selectedNodeId}
              setSelectedNodeId={setSelectedNodeId}
            />
          ))}
        </section>
      </DndContext>

      <form className="composer" onSubmit={handleSubmit}>
        <textarea
          value={textareaValue}
          onChange={(event) => setTextareaValue(event.target.value)}
          placeholder="Type your card text..."
          className="composer-input"
          rows={4}
        />
        <button type="submit" className="submit-button">
          Submit
        </button>
      </form>
    </main>
  )
}

export default App
