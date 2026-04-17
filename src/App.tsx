import { useState, useEffect, useRef, useCallback } from 'react';
import { Card, ListBox, ListBoxItem, Button } from "@heroui/react";
import { MoreHorizontal, ChevronRight, FilePlus, FileEdit, Share2, FolderInput, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Point { x: number; y: number; }

const SHARE_ITEMS = [
  { id: 'slack', label: 'Slack' },
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'email', label: 'Email' },
];

const MOVE_TO_ITEMS = [
  { id: 'projects', label: 'Projects' },
  { id: 'archive', label: 'Archive' },
  { id: 'external', label: 'External Drive' },
];

function pointInTriangle(p: Point, a: Point, b: Point, c: Point): boolean {
  const v0 = { x: c.x - a.x, y: c.y - a.y };
  const v1 = { x: b.x - a.x, y: b.y - a.y };
  const v2 = { x: p.x - a.x, y: p.y - a.y };
  const dot00 = v0.x * v0.x + v0.y * v0.y;
  const dot01 = v0.x * v1.x + v0.y * v1.y;
  const dot02 = v0.x * v2.x + v0.y * v2.y;
  const dot11 = v1.x * v1.x + v1.y * v1.y;
  const dot12 = v1.x * v2.x + v1.y * v2.y;
  const inv = 1 / (dot00 * dot11 - dot01 * dot01);
  const u = (dot11 * dot02 - dot01 * dot12) * inv;
  const v = (dot00 * dot12 - dot01 * dot02) * inv;
  return u >= 0 && v >= 0 && u + v < 1;
}

function App() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeSubmenu, setActiveSubmenu] = useState<'share' | 'move' | null>(null);
  const [showCone, setShowCone] = useState(false);
  const [frozenVertices, setFrozenVertices] = useState<{ p1: Point; p2: Point; p3: Point } | null>(null);
  const [inSafeZone, setInSafeZone] = useState(false);

  const submenuRef = useRef<HTMLDivElement>(null);
  const lastMousePos = useRef<Point>({ x: 0, y: 0 });
  const rafRef = useRef<number | null>(null);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    if (!activeSubmenu) setFrozenVertices(null);
  }, [activeSubmenu]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (rafRef.current) return;
    rafRef.current = requestAnimationFrame(() => {
      lastMousePos.current = { x: e.clientX, y: e.clientY };

      if (activeSubmenu && submenuRef.current) {
        const rect = submenuRef.current.getBoundingClientRect();
        const p2 = { x: rect.left, y: rect.top };
        const p3 = { x: rect.left, y: rect.bottom };

        if (showCone) {
          const padding = 48;
          const inVerticalRange = e.clientY >= rect.top - padding && e.clientY <= rect.bottom + padding;
          if (e.clientX < rect.left && inVerticalRange) {
            setFrozenVertices({ p1: lastMousePos.current, p2, p3 });
          }
        }

        if (frozenVertices) {
          const inside = e.clientX > frozenVertices.p1.x
            && pointInTriangle(lastMousePos.current, frozenVertices.p1, frozenVertices.p2, frozenVertices.p3);
          setInSafeZone(inside);
        }
      } else {
        setInSafeZone(false);
      }

      rafRef.current = null;
    });
  }, [activeSubmenu, showCone, frozenVertices]);

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [handleMouseMove]);

  const handleSubmenuEnter = (type: 'share' | 'move') => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setActiveSubmenu(type);
  };

  const handleOtherMouseEnter = () => {
    if (inSafeZone) return;
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(() => setActiveSubmenu(null), 50);
  };

  return (
    <div className="flex items-start justify-center min-h-screen w-full bg-[#f1f4f9] p-4 pt-32 text-[#1e293b]">
      <div className="relative">
        <Button
          isIconOnly
          variant="outline"
          className="bg-white shadow-sm border-1 border-gray-200 rounded-2xl w-10 h-10 min-w-10 hover:bg-gray-50 active:scale-95 transition-all"
          onPress={() => setIsOpen(!isOpen)}
        >
          <MoreHorizontal className="w-5 h-5 text-gray-500" />
        </Button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.96 }}
              transition={{ duration: 0.12, ease: "easeOut" }}
              className="absolute top-12 left-1/2 -translate-x-1/2 z-50"
            >
              <Card className="w-[240px] border-none menu-shadow rounded-[1.5rem] p-1 bg-white/95 backdrop-blur-sm">
                <Card.Content className="p-0">
                  <ListBox aria-label="Actions" variant="default" className="p-1">
                    <ListBoxItem id="new" onMouseEnter={handleOtherMouseEnter} className="p-3 rounded-xl hover:bg-gray-100">
                      <div className="flex items-center justify-between w-full text-sm">
                        <div className="flex items-center gap-2 text-gray-700 font-medium">
                          <FilePlus className="w-4 h-4 opacity-70" />
                          <span>New File</span>
                        </div>
                        <span className="text-[10px] text-gray-400 font-mono">⌘N</span>
                      </div>
                    </ListBoxItem>
                    <ListBoxItem id="open" onMouseEnter={handleOtherMouseEnter} className="p-3 rounded-xl hover:bg-gray-100">
                      <div className="flex items-center justify-between w-full text-sm">
                        <div className="flex items-center gap-2 text-gray-700 font-medium">
                          <FileEdit className="w-4 h-4 opacity-70" />
                          <span>Open...</span>
                        </div>
                        <span className="text-[10px] text-gray-400 font-mono">⌘O</span>
                      </div>
                    </ListBoxItem>

                    <ListBoxItem id="share" onMouseEnter={() => handleSubmenuEnter('share')} className={`p-3 rounded-xl transition-colors ${activeSubmenu === 'share' ? 'bg-blue-600 text-white' : 'hover:bg-gray-100 text-gray-700 font-medium'}`}>
                      <div className="flex items-center justify-between w-full text-sm">
                        <div className="flex items-center gap-2">
                          <Share2 className="w-4 h-4 opacity-70" />
                          <span>Share</span>
                        </div>
                        <ChevronRight className="w-4 h-4 opacity-40" />
                      </div>
                    </ListBoxItem>

                    <ListBoxItem id="move" onMouseEnter={() => handleSubmenuEnter('move')} className={`p-3 rounded-xl transition-colors ${activeSubmenu === 'move' ? 'bg-blue-600 text-white' : 'hover:bg-gray-100 text-gray-700 font-medium'}`}>
                      <div className="flex items-center justify-between w-full text-sm">
                        <div className="flex items-center gap-2">
                          <FolderInput className="w-4 h-4 opacity-70" />
                          <span>Move to</span>
                        </div>
                        <ChevronRight className="w-4 h-4 opacity-40" />
                      </div>
                    </ListBoxItem>

                    <ListBoxItem id="rename" onMouseEnter={handleOtherMouseEnter} className="p-3 rounded-xl hover:bg-gray-100 text-gray-700 font-medium">
                      <div className="flex items-center justify-between w-full text-sm">
                        <span>Rename</span>
                        <span className="text-[10px] text-gray-400 font-mono">⌘R</span>
                      </div>
                    </ListBoxItem>

                    <ListBoxItem id="delete" variant="danger" onMouseEnter={handleOtherMouseEnter} className="p-3 rounded-xl hover:bg-red-50 text-red-500 font-medium">
                      <div className="flex items-center gap-2 text-sm">
                        <Trash2 className="w-4 h-4" />
                        <span>Delete</span>
                      </div>
                    </ListBoxItem>
                  </ListBox>
                </Card.Content>
              </Card>

              <label className="flex items-center gap-2 cursor-pointer mt-3 mx-auto w-fit bg-white/80 backdrop-blur-md px-3 py-2 rounded-2xl border border-gray-200 shadow-sm select-none">
                <input
                  type="checkbox"
                  checked={showCone}
                  onChange={() => setShowCone(!showCone)}
                  className="w-4 h-4 accent-blue-600 cursor-pointer"
                />
                <span className="text-xs font-medium text-gray-600">Show prediction cone</span>
              </label>

              <AnimatePresence>
                {activeSubmenu && (
                  <motion.div
                    initial={{ opacity: 0, x: -5 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -5 }}
                    transition={{ duration: 0.1, ease: "easeOut" }}
                    className={`absolute z-50 ${activeSubmenu === 'share' ? 'top-[88px]' : 'top-[136px]'} left-[235px]`}
                    ref={submenuRef}
                  >
                    <Card className="w-[180px] border-none menu-shadow rounded-[1.2rem] p-1 bg-white/95 backdrop-blur-sm">
                      <Card.Content className="p-0">
                        <ListBox aria-label="Submenu" variant="default" className="p-1">
                          {(activeSubmenu === 'share' ? SHARE_ITEMS : MOVE_TO_ITEMS).map((item) => (
                            <ListBoxItem id={item.id} key={item.id} className="p-3 rounded-xl hover:bg-gray-100 text-sm text-gray-700 font-medium">
                              {item.label}
                            </ListBoxItem>
                          ))}
                        </ListBox>
                      </Card.Content>
                    </Card>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {showCone && frozenVertices && (
        <svg className="fixed inset-0 pointer-events-none z-[100]" style={{ width: '100vw', height: '100vh' }}>
          <polygon
            points={`${frozenVertices.p1.x},${frozenVertices.p1.y} ${frozenVertices.p2.x},${frozenVertices.p2.y} ${frozenVertices.p3.x},${frozenVertices.p3.y}`}
            fill="rgba(239,68,68,0.08)"
            stroke="rgba(239,68,68,0.6)"
            strokeWidth="1.5"
            strokeDasharray="6 3"
          />
          <circle cx={frozenVertices.p1.x} cy={frozenVertices.p1.y} r="4" fill="white" stroke="#2563eb" strokeWidth="1.5" />
          <circle cx={frozenVertices.p2.x} cy={frozenVertices.p2.y} r="3" fill="#2563eb" />
          <circle cx={frozenVertices.p3.x} cy={frozenVertices.p3.y} r="3" fill="#2563eb" />
        </svg>
      )}
    </div>
  );
}

export default App;
