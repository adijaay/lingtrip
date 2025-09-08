import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { X, User, RefreshCw } from 'lucide-react';

interface ActorSwitchModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentActor: 'JAY' | 'LING';
  onActorSwitch: (actor: 'JAY' | 'LING') => void;
}

export function ActorSwitchModal({ isOpen, onClose, currentActor, onActorSwitch }: ActorSwitchModalProps) {
  const [selectedActor, setSelectedActor] = useState<'JAY' | 'LING'>(currentActor);
  const [isSwitching, setIsSwitching] = useState(false);

  const handleSwitch = async () => {
    if (selectedActor === currentActor || isSwitching) return;

    setIsSwitching(true);
    
    // Simulate transition delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    onActorSwitch(selectedActor);
    setIsSwitching(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="w-full max-w-sm"
        >
          <Card className="p-6 shadow-2xl border-2 border-border bg-card">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                  <User className="w-5 h-5 text-muted-foreground" />
                </div>
                <div>
                  <h3>Switch Identity</h3>
                  <p className="text-sm text-muted-foreground">
                    Currently signed in as {currentActor}
                  </p>
                </div>
              </div>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="p-1 hover:bg-muted"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>

            {/* Actor Selection */}
            <div className="space-y-3 mb-6">
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Card 
                  className={`p-4 cursor-pointer transition-all duration-200 border-2 ${
                    selectedActor === 'JAY' 
                      ? 'border-gray-400 bg-gray-50 shadow-md' 
                      : 'border-border hover:border-gray-300'
                  }`}
                  onClick={() => setSelectedActor('JAY')}
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 rounded-full bg-gray-500 flex items-center justify-center">
                      <span className="text-white">J</span>
                    </div>
                    <div className="flex-1">
                      <h4 className="text-gray-700">JAY</h4>
                      <p className="text-sm text-gray-500">
                        Cool, calculated decisions
                      </p>
                    </div>
                    {currentActor === 'JAY' && (
                      <div className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full">
                        Current
                      </div>
                    )}
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: selectedActor === 'JAY' ? 1 : 0 }}
                      className="w-6 h-6 rounded-full bg-gray-500 flex items-center justify-center"
                    >
                      <span className="text-white text-xs">✓</span>
                    </motion.div>
                  </div>
                </Card>
              </motion.div>

              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Card 
                  className={`p-4 cursor-pointer transition-all duration-200 border-2 ${
                    selectedActor === 'LING' 
                      ? 'border-pink-400 bg-pink-50 shadow-md' 
                      : 'border-border hover:border-pink-300'
                  }`}
                  onClick={() => setSelectedActor('LING')}
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 rounded-full bg-pink-500 flex items-center justify-center">
                      <span className="text-white">L</span>
                    </div>
                    <div className="flex-1">
                      <h4 className="text-pink-700">LING</h4>
                      <p className="text-sm text-pink-500">
                        Thoughtful, intuitive choices
                      </p>
                    </div>
                    {currentActor === 'LING' && (
                      <div className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full">
                        Current
                      </div>
                    )}
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: selectedActor === 'LING' ? 1 : 0 }}
                      className="w-6 h-6 rounded-full bg-pink-500 flex items-center justify-center"
                    >
                      <span className="text-white text-xs">✓</span>
                    </motion.div>
                  </div>
                </Card>
              </motion.div>
            </div>

            {/* Warning */}
            {selectedActor !== currentActor && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg"
              >
                <p className="text-sm text-yellow-800">
                  <strong>Note:</strong> Switching will change your perspective and voting access. 
                  Any pending changes you made will still require approval from the other actor.
                </p>
              </motion.div>
            )}

            {/* Action Buttons */}
            <div className="flex space-x-3">
              <Button
                variant="outline"
                onClick={onClose}
                className="flex-1"
                disabled={isSwitching}
              >
                Cancel
              </Button>
              
              <Button
                onClick={handleSwitch}
                disabled={selectedActor === currentActor || isSwitching}
                className={`flex-1 ${
                  selectedActor === 'JAY'
                    ? 'bg-gray-600 hover:bg-gray-700'
                    : 'bg-pink-600 hover:bg-pink-700'
                } text-white`}
              >
                {isSwitching ? (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="w-4 h-4 mr-2"
                    >
                      <RefreshCw className="w-4 h-4" />
                    </motion.div>
                    Switching...
                  </>
                ) : selectedActor === currentActor ? (
                  'Current Actor'
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Switch to {selectedActor}
                  </>
                )}
              </Button>
            </div>
          </Card>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}