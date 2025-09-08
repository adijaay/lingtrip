import { motion, AnimatePresence } from "motion/react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Clock, CheckCircle, XCircle, User } from "lucide-react";

interface Change {
  id: string;
  type: "vote" | "reorder";
  actor: "JAY" | "LING";
  itemId: string;
  itemName: string;
  description: string;
  timestamp: Date;
  oldValue?: any;
  newValue?: any;
}

interface PendingChangesModalProps {
  isOpen: boolean;
  onClose: () => void;
  pendingChanges: Change[];
  currentActor: "JAY" | "LING";
  onAcceptChange: (changeId: string) => void;
  onRejectChange: (changeId: string) => void;
  isLoading?: boolean;
}

export function PendingChangesModal({
  isOpen,
  onClose,
  pendingChanges,
  currentActor,
  onAcceptChange,
  onRejectChange,
  isLoading = false,
}: PendingChangesModalProps) {
  const actorTheme = currentActor === "JAY" ? "gray" : "pink";

  // Separate changes by who can act on them
  const changesForCurrentActor = pendingChanges.filter(
    (change) => change.actor !== currentActor
  );
  const ownPendingChanges = pendingChanges.filter(
    (change) => change.actor === currentActor
  );

  const formatTimestamp = (timestamp: Date) => {
    const now = new Date();
    const diff = now.getTime() - timestamp.getTime();
    const minutes = Math.floor(diff / 60000);
    
    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`;
    return timestamp.toLocaleDateString();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md mx-auto max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Clock className="w-5 h-5" />
            <span>Pending Changes</span>
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-4">
          {/* Changes that current actor can approve/reject */}
          {changesForCurrentActor.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-muted-foreground mb-3">
                Waiting for your approval ({changesForCurrentActor.length})
              </h4>
              <div className="space-y-3">
                {changesForCurrentActor.map((change) => (
                  <motion.div
                    key={change.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                  >
                    <Card className="p-4 bg-blue-50 border-blue-200">
                      <div className="space-y-3">
                        <div className="flex items-start justify-between">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center space-x-2 mb-1">
                              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs text-white ${
                                change.actor === "JAY" ? "bg-gray-500" : "bg-pink-500"
                              }`}>
                                {change.actor[0]}
                              </div>
                              <span className="text-sm font-medium">
                                {change.actor}
                              </span>
                              <Badge variant="secondary" className="text-xs">
                                {change.type}
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-700 mb-1">
                              {change.description}
                            </p>
                            {/* Show detailed changes for reorder */}
                            {change.type === 'reorder' && change.oldValue && change.newValue && (
                              <div className="text-xs text-gray-600 bg-gray-50 rounded p-2 mt-2">
                                <p className="font-medium mb-1">Priority Changes:</p>
                                {change.oldValue.map((oldItem, index) => {
                                  const newItem = change.newValue.find(item => item.id === oldItem.id);
                                  if (newItem && oldItem.priority !== newItem.priority) {
                                    return (
                                      <div key={oldItem.id} className="flex justify-between">
                                        <span className="truncate">{oldItem.name}</span>
                                        <span>{oldItem.priority} → {newItem.priority}</span>
                                      </div>
                                    );
                                  }
                                  return null;
                                }).filter(Boolean)}
                              </div>
                            )}
                            <p className="text-xs text-muted-foreground">
                              {formatTimestamp(change.timestamp)}
                            </p>
                          </div>
                        </div>

                        <div className="flex space-x-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onRejectChange(change.id)}
                            disabled={isLoading}
                            className="flex-1 border-red-300 text-red-600 hover:bg-red-50"
                          >
                            {isLoading ? (
                              <div className="w-3 h-3 animate-spin rounded-full border border-red-600 border-t-transparent"></div>
                            ) : (
                              <>
                                <XCircle className="w-3 h-3 mr-1" />
                                Reject
                              </>
                            )}
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => onAcceptChange(change.id)}
                            disabled={isLoading}
                            className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                          >
                            {isLoading ? (
                              <div className="w-3 h-3 animate-spin rounded-full border border-white border-t-transparent"></div>
                            ) : (
                              <>
                                <CheckCircle className="w-3 h-3 mr-1" />
                                Accept
                              </>
                            )}
                          </Button>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* Own pending changes (read-only) */}
          {ownPendingChanges.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-muted-foreground mb-3">
                Your changes awaiting approval ({ownPendingChanges.length})
              </h4>
              <div className="space-y-3">
                {ownPendingChanges.map((change) => (
                  <motion.div
                    key={change.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                  >
                    <Card className="p-4 bg-yellow-50 border-yellow-200">
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2 mb-1">
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs text-white ${
                              actorTheme === "gray" ? "bg-gray-500" : "bg-pink-500"
                            }`}>
                              {currentActor[0]}
                            </div>
                            <span className="text-sm font-medium">You</span>
                            <Badge variant="secondary" className="text-xs">
                              {change.type}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-700 mb-1">
                            {change.description}
                          </p>
                          {/* Show detailed changes for reorder */}
                          {change.type === 'reorder' && change.oldValue && change.newValue && (
                            <div className="text-xs text-gray-600 bg-gray-50 rounded p-2 mt-2">
                              <p className="font-medium mb-1">Priority Changes:</p>
                              {change.oldValue.map((oldItem, index) => {
                                const newItem = change.newValue.find(item => item.id === oldItem.id);
                                if (newItem && oldItem.priority !== newItem.priority) {
                                  return (
                                    <div key={oldItem.id} className="flex justify-between">
                                      <span className="truncate">{oldItem.name}</span>
                                      <span>{oldItem.priority} → {newItem.priority}</span>
                                    </div>
                                  );
                                }
                                return null;
                              }).filter(Boolean)}
                            </div>
                          )}
                          <p className="text-xs text-muted-foreground">
                            {formatTimestamp(change.timestamp)} • Waiting for{" "}
                            {change.actor === "JAY" ? "LING" : "JAY"}
                          </p>
                        </div>
                        <div className="flex items-center space-x-1 flex-shrink-0">
                          <Clock className="w-4 h-4 text-yellow-600" />
                          <span className="text-xs text-yellow-700">Pending</span>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* Empty state */}
          {pendingChanges.length === 0 && (
            <div className="text-center py-8">
              <CheckCircle className="w-12 h-12 mx-auto mb-4 text-green-500 opacity-50" />
              <h4 className="text-sm font-medium text-muted-foreground mb-2">
                No pending changes
              </h4>
              <p className="text-xs text-muted-foreground">
                All changes have been processed
              </p>
            </div>
          )}
        </div>

        <div className="border-t pt-4">
          <Button onClick={onClose} className="w-full" variant="outline">
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}