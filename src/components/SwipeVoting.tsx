import { useState, useRef } from 'react';
import { motion, PanInfo, useMotionValue, useTransform } from 'motion/react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ArrowLeft, ThumbsUp, ThumbsDown, X, Check } from 'lucide-react';

interface Item {
  id: string;
  name: string;
  type: 'place' | 'food';
  priority: number;
  votes: {
    JAY?: 'OK' | 'NO';
    LING?: 'OK' | 'NO';
  };
  lastModified: Date;
  modifiedBy: 'JAY' | 'LING';
  createdBy: 'JAY' | 'LING';
}

interface SwipeVotingProps {
  currentActor: 'JAY' | 'LING';
  items: Item[];
  onVote: (itemId: string, vote: 'OK' | 'NO') => void;
  onBack: () => void;
  isLoading?: boolean;
}

export function SwipeVoting({ currentActor, items, onVote, onBack, isLoading = false }: SwipeVotingProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isVoting, setIsVoting] = useState(false);
  const [voteProcessing, setVoteProcessing] = useState(false);
  
  const actorTheme = currentActor === 'JAY' ? 'gray' : 'pink';
  
  // Filter items that haven't been voted on by current actor
  const unvotedItems = items.filter(item => item.votes[currentActor] === undefined);
  
  const currentItem = unvotedItems[currentIndex];
  
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-25, 25]);
  const opacity = useTransform(x, [-200, -100, 0, 100, 200], [0, 1, 1, 1, 0]);
  const leftIndicatorOpacity = useTransform(x, [0, -100], [0, 1]);
  const rightIndicatorOpacity = useTransform(x, [0, 100], [0, 1]);
  
  const handleDrag = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    // Visual feedback during drag
  };
  
  const handleDragEnd = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const swipeThreshold = 100;
    
    if (Math.abs(info.offset.x) > swipeThreshold) {
      const vote = info.offset.x > 0 ? 'OK' : 'NO';
      handleVote(vote);
    } else {
      // Snap back to center
      x.set(0);
    }
  };
  
  const handleVote = async (vote: 'OK' | 'NO') => {
    if (!currentItem || isVoting || isLoading || voteProcessing) return;
    
    setIsVoting(true);
    setVoteProcessing(true);
    
    // Animate the card away
    const targetX = vote === 'OK' ? 300 : -300;
    x.set(targetX);
    
    try {
      // Wait for animation and vote processing
      await new Promise(resolve => setTimeout(resolve, 300));
      
      // Submit the vote and wait for it to complete
      await onVote(currentItem.id, vote);
      
      // Move to next item or go back if done
      if (currentIndex < unvotedItems.length - 1) {
        setCurrentIndex(currentIndex + 1);
        x.set(0);
      } else {
        onBack();
      }
    } catch (error) {
      console.error('Error processing vote:', error);
      // Reset position on error
      x.set(0);
    } finally {
      setIsVoting(false);
      setVoteProcessing(false);
    }
  };

  if (unvotedItems.length === 0) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center space-y-6"
        >
          <div className={`w-20 h-20 rounded-full mx-auto flex items-center justify-center ${
            actorTheme === 'gray' ? 'bg-gray-100' : 'bg-pink-100'
          }`}>
            <Check className={`w-10 h-10 ${
              actorTheme === 'gray' ? 'text-gray-600' : 'text-pink-600'
            }`} />
          </div>
          
          <div>
            <h2>All Done!</h2>
            <p className="text-muted-foreground mt-2">
              You've voted on all available items
            </p>
          </div>
          
          <Button onClick={onBack} className={`${
            actorTheme === 'gray' 
              ? 'bg-gray-600 hover:bg-gray-700' 
              : 'bg-pink-600 hover:bg-pink-700'
          } text-white`}>
            Back to Dashboard
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className={`sticky top-0 z-40 bg-background border-b border-border p-4 ${
        actorTheme === 'gray' ? 'bg-gray-50' : 'bg-pink-50'
      }`}>
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={onBack} className="p-2">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          
          <div className="text-center">
            <h2>Voting</h2>
            <p className="text-sm text-muted-foreground">
              {currentIndex + 1} of {unvotedItems.length}
            </p>
          </div>
          
          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
            actorTheme === 'gray' ? 'bg-gray-500' : 'bg-pink-500'
          }`}>
            <span className="text-white text-sm">{currentActor[0]}</span>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="px-4 py-2">
        <div className="w-full bg-gray-200 rounded-full h-2">
          <motion.div
            className={`h-2 rounded-full ${
              actorTheme === 'gray' ? 'bg-gray-600' : 'bg-pink-600'
            }`}
            initial={{ width: 0 }}
            animate={{ 
              width: `${((currentIndex + 1) / unvotedItems.length) * 100}%` 
            }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Voting Interface */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="relative w-full max-w-sm">
          {/* Current Card */}
          {currentItem && (
            <motion.div
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              onDrag={handleDrag}
              onDragEnd={handleDragEnd}
              style={{ x, rotate, opacity }}
              className="relative"
            >
              <div className="bg-card border border-border rounded-2xl p-6 shadow-lg cursor-grab active:cursor-grabbing">
                <div className="text-center space-y-4">
                  <Badge variant="secondary" className="text-sm">
                    {currentItem.type}
                  </Badge>
                  
                  <h3 className="text-xl">{currentItem.name}</h3>
                  
                  <div className="text-sm text-muted-foreground">
                    Priority {currentItem.priority} • Created by {currentItem.createdBy}
                  </div>
                  
                  {/* Swipe indicators */}
                  <motion.div
                    className="absolute -left-4 top-1/2 -translate-y-1/2"
                    style={{
                      opacity: leftIndicatorOpacity
                    }}
                  >
                    <div className="bg-red-500 text-white p-3 rounded-full shadow-lg">
                      <X className="w-6 h-6" />
                    </div>
                  </motion.div>
                  
                  <motion.div
                    className="absolute -right-4 top-1/2 -translate-y-1/2"
                    style={{
                      opacity: rightIndicatorOpacity
                    }}
                  >
                    <div className="bg-green-500 text-white p-3 rounded-full shadow-lg">
                      <Check className="w-6 h-6" />
                    </div>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Next Card Preview */}
          {unvotedItems[currentIndex + 1] && (
            <div className="absolute inset-0 -z-10 scale-95 opacity-50">
              <div className="bg-card border border-border rounded-2xl p-6 shadow-md">
                <div className="text-center">
                  <h3 className="text-xl">{unvotedItems[currentIndex + 1].name}</h3>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="p-6 space-y-4">
        <div className="flex space-x-4">
          <Button
            onClick={() => handleVote('NO')}
            disabled={isVoting || isLoading || voteProcessing}
            className="flex-1 bg-red-500 hover:bg-red-600 text-white h-14 disabled:opacity-50"
          >
            {(isLoading || voteProcessing) ? (
              <div className="w-5 h-5 mr-2 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
            ) : (
              <ThumbsDown className="w-5 h-5 mr-2" />
            )}
            {(isLoading || voteProcessing) ? "Processing..." : "NO"}
          </Button>
          
          <Button
            onClick={() => handleVote('OK')}
            disabled={isVoting || isLoading || voteProcessing}
            className="flex-1 bg-green-500 hover:bg-green-600 text-white h-14 disabled:opacity-50"
          >
            {(isLoading || voteProcessing) ? (
              <div className="w-5 h-5 mr-2 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
            ) : (
              <ThumbsUp className="w-5 h-5 mr-2" />
            )}
            {(isLoading || voteProcessing) ? "Processing..." : "OK"}
          </Button>
        </div>
        
        <p className="text-center text-sm text-muted-foreground">
          Swipe left for NO, right for OK
        </p>
      </div>
    </div>
  );
}