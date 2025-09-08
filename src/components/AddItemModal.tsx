import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { X, Plus, MapPin, Utensils } from 'lucide-react';

interface AddItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddItem: (name: string, type: 'place' | 'food') => void;
  currentActor: 'JAY' | 'LING';
  isLoading?: boolean;
}

export function AddItemModal({ isOpen, onClose, onAddItem, currentActor, isLoading = false }: AddItemModalProps) {
  const [itemName, setItemName] = useState('');
  const [selectedType, setSelectedType] = useState<'place' | 'food' | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const actorTheme = currentActor === 'JAY' ? 'gray' : 'pink';

  const handleSubmit = async () => {
    if (!itemName.trim() || !selectedType || isSubmitting || isLoading) return;

    setIsSubmitting(true);
    
    try {
      await onAddItem(itemName.trim(), selectedType);
      
      // Reset form
      setItemName('');
      setSelectedType(null);
      onClose();
    } catch (error) {
      console.error('Error submitting item:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setItemName('');
    setSelectedType(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 bg-black/50">
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, y: 100, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 100, scale: 0.95 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="w-full max-w-sm"
        >
          <Card className="p-6 shadow-2xl border-2 border-border bg-card">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  actorTheme === 'gray' ? 'bg-gray-500' : 'bg-pink-500'
                }`}>
                  <Plus className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3>Add New Item</h3>
                  <p className="text-sm text-muted-foreground">
                    Created by {currentActor}
                  </p>
                </div>
              </div>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClose}
                className="p-1 hover:bg-muted"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>

            {/* Item Name Input */}
            <div className="space-y-4">
              <div>
                <label className="text-sm">Item Name</label>
                <Input
                  placeholder="Enter item name..."
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  className={`mt-1 focus:ring-2 ${
                    actorTheme === 'gray' 
                      ? 'focus:ring-gray-500' 
                      : 'focus:ring-pink-500'
                  }`}
                  autoFocus
                />
              </div>

              {/* Type Selection */}
              <div>
                <label className="text-sm">Type</label>
                <div className="grid grid-cols-2 gap-3 mt-2">
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Card
                      className={`p-4 cursor-pointer transition-all border-2 ${
                        selectedType === 'place'
                          ? `${actorTheme === 'gray' ? 'border-gray-400 bg-gray-50' : 'border-pink-400 bg-pink-50'} shadow-md`
                          : 'border-border hover:border-muted-foreground'
                      }`}
                      onClick={() => setSelectedType('place')}
                    >
                      <div className="text-center space-y-2">
                        <MapPin className={`w-6 h-6 mx-auto ${
                          selectedType === 'place'
                            ? actorTheme === 'gray' ? 'text-gray-600' : 'text-pink-600'
                            : 'text-muted-foreground'
                        }`} />
                        <div>
                          <p className="text-sm font-medium">Place</p>
                          <p className="text-xs text-muted-foreground">Location or venue</p>
                        </div>
                      </div>
                    </Card>
                  </motion.div>

                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Card
                      className={`p-4 cursor-pointer transition-all border-2 ${
                        selectedType === 'food'
                          ? `${actorTheme === 'gray' ? 'border-gray-400 bg-gray-50' : 'border-pink-400 bg-pink-50'} shadow-md`
                          : 'border-border hover:border-muted-foreground'
                      }`}
                      onClick={() => setSelectedType('food')}
                    >
                      <div className="text-center space-y-2">
                        <Utensils className={`w-6 h-6 mx-auto ${
                          selectedType === 'food'
                            ? actorTheme === 'gray' ? 'text-gray-600' : 'text-pink-600'
                            : 'text-muted-foreground'
                        }`} />
                        <div>
                          <p className="text-sm font-medium">Food</p>
                          <p className="text-xs text-muted-foreground">Meal or cuisine</p>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-3 mt-6">
              <Button
                variant="outline"
                onClick={handleClose}
                className="flex-1"
                disabled={isSubmitting || isLoading}
              >
                Cancel
              </Button>
              
              <Button
                onClick={handleSubmit}
                disabled={!itemName.trim() || !selectedType || isSubmitting || isLoading}
                className={`flex-1 ${
                  actorTheme === 'gray'
                    ? 'bg-gray-600 hover:bg-gray-700'
                    : 'bg-pink-600 hover:bg-pink-700'
                } text-white disabled:opacity-50`}
              >
                {(isSubmitting || isLoading) ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                  />
                ) : (
                  <>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Item
                  </>
                )}
              </Button>
            </div>

            {/* Preview */}
            {itemName.trim() && selectedType && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mt-4 pt-4 border-t border-border"
              >
                <p className="text-xs text-muted-foreground mb-2">Preview:</p>
                <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-medium">{itemName}</span>
                    <Badge variant="secondary" className="text-xs">
                      {selectedType}
                    </Badge>
                  </div>
                  <Badge 
                    className={`text-xs ${
                      actorTheme === 'gray' 
                        ? 'bg-gray-100 text-gray-700' 
                        : 'bg-pink-100 text-pink-700'
                    }`}
                  >
                    {currentActor}
                  </Badge>
                </div>
              </motion.div>
            )}
          </Card>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}