import { useState } from 'react';
import { motion } from 'motion/react';
import { Button } from './ui/button';
import { Card } from './ui/card';

interface ActorSelectionProps {
  onActorSelect: (actor: 'JAY' | 'LING') => void;
}

export function ActorSelection({ onActorSelect }: ActorSelectionProps) {
  const [selectedActor, setSelectedActor] = useState<'JAY' | 'LING' | null>(null);

  const handleSelect = (actor: 'JAY' | 'LING') => {
    setSelectedActor(actor);
    setTimeout(() => onActorSelect(actor), 300);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm space-y-8"
      >
        <div className="text-center space-y-4">
          <h1>Choose Your Identity</h1>
          <p className="text-muted-foreground">
            Select who you are to get started with collaborative decision-making
          </p>
        </div>

        <div className="space-y-4">
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Card 
              className={`p-6 cursor-pointer transition-all duration-200 border-2 ${
                selectedActor === 'JAY' 
                  ? 'border-gray-400 bg-gray-50 shadow-lg' 
                  : 'border-border hover:border-gray-300'
              }`}
              onClick={() => handleSelect('JAY')}
            >
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 rounded-full bg-gray-500 flex items-center justify-center">
                  <span className="text-white">J</span>
                </div>
                <div className="flex-1">
                  <h3 className="text-gray-700">JAY</h3>
                  <p className="text-sm text-gray-500">
                    Cool, calculated decisions
                  </p>
                </div>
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
              className={`p-6 cursor-pointer transition-all duration-200 border-2 ${
                selectedActor === 'LING' 
                  ? 'border-pink-400 bg-pink-50 shadow-lg' 
                  : 'border-border hover:border-pink-300'
              }`}
              onClick={() => handleSelect('LING')}
            >
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 rounded-full bg-pink-500 flex items-center justify-center">
                  <span className="text-white">L</span>
                </div>
                <div className="flex-1">
                  <h3 className="text-pink-700">LING</h3>
                  <p className="text-sm text-pink-500">
                    Thoughtful, intuitive choices
                  </p>
                </div>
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

        <div className="text-center">
          <p className="text-xs text-muted-foreground">
            Your selection will be remembered for this session
          </p>
        </div>
      </motion.div>
    </div>
  );
}