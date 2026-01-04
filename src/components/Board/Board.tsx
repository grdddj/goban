import { useRef, useEffect, useCallback, useState } from 'react';
import type { BoardState, Position } from '../../engine/types';

interface BoardProps {
  boardState: BoardState;
  boardSize: number;
  onIntersectionClick?: (pos: Position) => void;
  disabled?: boolean;
  lastMove?: Position | null;
  currentPlayer?: 'black' | 'white';
}

const PADDING_RATIO = 0.04;
const STAR_POINTS: Record<number, Position[]> = {
  9: [
    { x: 2, y: 2 },
    { x: 6, y: 2 },
    { x: 4, y: 4 },
    { x: 2, y: 6 },
    { x: 6, y: 6 },
  ],
  13: [
    { x: 3, y: 3 },
    { x: 9, y: 3 },
    { x: 6, y: 6 },
    { x: 3, y: 9 },
    { x: 9, y: 9 },
  ],
  19: [
    { x: 3, y: 3 },
    { x: 9, y: 3 },
    { x: 15, y: 3 },
    { x: 3, y: 9 },
    { x: 9, y: 9 },
    { x: 15, y: 9 },
    { x: 3, y: 15 },
    { x: 9, y: 15 },
    { x: 15, y: 15 },
  ],
};

export default function Board({
  boardState,
  boardSize,
  onIntersectionClick,
  disabled = false,
  lastMove,
  currentPlayer,
}: BoardProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [canvasSize, setCanvasSize] = useState(600);
  const [hoveredPos, setHoveredPos] = useState<Position | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const size = Math.min(rect.width, rect.height);
      setCanvasSize(Math.floor(size));
    };

    updateSize();

    const observer = new ResizeObserver(updateSize);
    observer.observe(container);

    return () => observer.disconnect();
  }, []);

  const padding = canvasSize * PADDING_RATIO;
  const cellSize = (canvasSize - padding * 2) / (boardSize - 1);

  const drawBoard = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = canvasSize * dpr;
    canvas.height = canvasSize * dpr;
    ctx.scale(dpr, dpr);

    ctx.fillStyle = '#dcb35c';
    ctx.fillRect(0, 0, canvasSize, canvasSize);

    ctx.strokeStyle = '#2c2c2c';
    ctx.lineWidth = Math.max(1, canvasSize / 600);

    for (let i = 0; i < boardSize; i++) {
      const pos = padding + i * cellSize;
      ctx.beginPath();
      ctx.moveTo(padding, pos);
      ctx.lineTo(canvasSize - padding, pos);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(pos, padding);
      ctx.lineTo(pos, canvasSize - padding);
      ctx.stroke();
    }

    const starPoints = STAR_POINTS[boardSize] ?? [];
    const starRadius = Math.max(3, cellSize * 0.12);
    for (const point of starPoints) {
      const x = padding + point.x * cellSize;
      const y = padding + point.y * cellSize;
      ctx.beginPath();
      ctx.arc(x, y, starRadius, 0, Math.PI * 2);
      ctx.fillStyle = '#2c2c2c';
      ctx.fill();
    }

    const stoneRadius = cellSize * 0.45;
    for (let y = 0; y < boardSize; y++) {
      for (let x = 0; x < boardSize; x++) {
        const stone = boardState.stones[y]?.[x];
        if (stone) {
          const cx = padding + x * cellSize;
          const cy = padding + y * cellSize;

          ctx.beginPath();
          ctx.arc(cx, cy, stoneRadius, 0, Math.PI * 2);

          if (stone === 'black') {
            const gradient = ctx.createRadialGradient(
              cx - stoneRadius * 0.3,
              cy - stoneRadius * 0.3,
              0,
              cx,
              cy,
              stoneRadius
            );
            gradient.addColorStop(0, '#4a4a4a');
            gradient.addColorStop(1, '#1a1a1a');
            ctx.fillStyle = gradient;
          } else {
            const gradient = ctx.createRadialGradient(
              cx - stoneRadius * 0.3,
              cy - stoneRadius * 0.3,
              0,
              cx,
              cy,
              stoneRadius
            );
            gradient.addColorStop(0, '#ffffff');
            gradient.addColorStop(1, '#d0d0d0');
            ctx.fillStyle = gradient;
          }
          ctx.fill();
          ctx.strokeStyle = stone === 'black' ? '#000' : '#888';
          ctx.lineWidth = Math.max(1, canvasSize / 600);
          ctx.stroke();
        }
      }
    }

    if (lastMove) {
      const cx = padding + lastMove.x * cellSize;
      const cy = padding + lastMove.y * cellSize;
      const stone = boardState.stones[lastMove.y]?.[lastMove.x];
      if (stone) {
        ctx.beginPath();
        ctx.arc(cx, cy, stoneRadius * 0.3, 0, Math.PI * 2);
        ctx.fillStyle = stone === 'black' ? '#fff' : '#000';
        ctx.fill();
      }
    }

    // Draw hover preview stone
    if (hoveredPos && currentPlayer && !disabled) {
      const hx = hoveredPos.x;
      const hy = hoveredPos.y;
      // Only show preview on empty intersections
      if (!boardState.stones[hy]?.[hx]) {
        const cx = padding + hx * cellSize;
        const cy = padding + hy * cellSize;

        ctx.globalAlpha = 0.4;
        ctx.beginPath();
        ctx.arc(cx, cy, stoneRadius, 0, Math.PI * 2);

        if (currentPlayer === 'black') {
          ctx.fillStyle = '#1a1a1a';
        } else {
          ctx.fillStyle = '#e0e0e0';
        }
        ctx.fill();
        ctx.globalAlpha = 1.0;
      }
    }
  }, [
    boardState,
    boardSize,
    canvasSize,
    cellSize,
    padding,
    lastMove,
    hoveredPos,
    currentPlayer,
    disabled,
  ]);

  useEffect(() => {
    drawBoard();
  }, [drawBoard]);

  const getIntersectionFromEvent = (e: React.MouseEvent<HTMLCanvasElement>): Position | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    const rect = canvas.getBoundingClientRect();
    const mouseX = (e.clientX - rect.left) * (canvasSize / rect.width);
    const mouseY = (e.clientY - rect.top) * (canvasSize / rect.height);

    const x = Math.round((mouseX - padding) / cellSize);
    const y = Math.round((mouseY - padding) / cellSize);

    if (x >= 0 && x < boardSize && y >= 0 && y < boardSize) {
      return { x, y };
    }
    return null;
  };

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (disabled || !onIntersectionClick) return;
    const pos = getIntersectionFromEvent(e);
    if (pos) {
      onIntersectionClick(pos);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (disabled) {
      setHoveredPos(null);
      return;
    }
    const pos = getIntersectionFromEvent(e);
    setHoveredPos(pos);
  };

  const handleMouseLeave = () => {
    setHoveredPos(null);
  };

  return (
    <div
      ref={containerRef}
      className="board-container w-full h-full flex justify-center items-start lg:items-center"
    >
      <div
        className="relative rounded-2xl"
        style={{
          padding: '8px',
          background: 'linear-gradient(145deg, #c9a040 0%, #b8923a 100%)',
          boxShadow: `
            0 20px 60px rgba(180, 140, 60, 0.3),
            0 8px 24px rgba(0, 0, 0, 0.15),
            inset 0 1px 0 rgba(255, 255, 255, 0.2),
            inset 0 -1px 0 rgba(0, 0, 0, 0.1)
          `,
        }}
      >
        <canvas
          ref={canvasRef}
          style={{ width: canvasSize, height: canvasSize }}
          onClick={handleClick}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className={`board-canvas rounded-xl ${disabled ? 'cursor-not-allowed opacity-90' : 'cursor-pointer'}`}
          aria-label={`Go board ${boardSize} by ${boardSize}`}
          role="img"
        />
      </div>
    </div>
  );
}
