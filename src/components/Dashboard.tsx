import { useState, useRef, useCallback, useEffect } from "react";
import { motion, Reorder } from "motion/react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import {
  GripVertical,
  User,
  Clock,
  CheckCircle,
  XCircle,
  Plus,
  Crown,
  ThumbsUp,
  ThumbsDown,
} from "lucide-react";

interface Item {
  id: string;
  name: string;
  type: "place" | "food";
  priority: number;
  votes: {
    JAY?: "OK" | "NO";
    LING?: "OK" | "NO";
  };
  lastModified: Date;
  modifiedBy: "JAY" | "LING";
  createdBy: "JAY" | "LING";
}

interface DashboardProps {
  currentActor: "JAY" | "LING";
  items: Item[];
  onItemsReorder: (items: Item[]) => void;
  onVote: (itemId: string, vote: "OK" | "NO") => void;
  onViewActivityLog: () => void;
  onAddItem: () => void;
  onProfileClick: () => void;
  isLoading?: boolean;
}

export function Dashboard({
  currentActor,
  items,
  onItemsReorder,
  onVote,
  onViewActivityLog,
  onAddItem,
  onProfileClick,
  isLoading = false,
}: DashboardProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [localItems, setLocalItems] = useState(items);
  const dragTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Update localItems when items prop changes
  useEffect(() => {
    setLocalItems(items);
  }, [items]);

  // Calculate vote counts for current actor using the source items
  const currentActorApprovedCount = items.filter(
    (item) => item.votes[currentActor] === "OK"
  ).length;

  const currentActorRejectedCount = items.filter(
    (item) => item.votes[currentActor] === "NO"
  ).length;

  const currentActorUnvotedCount = items.filter(
    (item) => item.votes[currentActor] === undefined
  ).length;

  const actorTheme = currentActor === "JAY" ? "gray" : "pink";

  const getVotingStatus = (item: Item) => {
    const jayVote = item.votes.JAY;
    const lingVote = item.votes.LING;

    if (!jayVote && !lingVote) return "unvoted";
    if (!jayVote || !lingVote) return "partial";
    return "completed";
  };

  const getVoteResult = (item: Item) => {
    const jayVote = item.votes.JAY;
    const lingVote = item.votes.LING;

    if (jayVote && lingVote) {
      if (jayVote === "OK" && lingVote === "OK") return "approved";
      if (jayVote === "NO" || lingVote === "NO") return "rejected";
    }
    return "pending";
  };

  // Debounced save function
  const debouncedSave = useCallback((updatedItems: Item[]) => {
    if (dragTimeoutRef.current) {
      clearTimeout(dragTimeoutRef.current);
    }
    
    dragTimeoutRef.current = setTimeout(() => {
      onItemsReorder(updatedItems);
    }, 800); // 800ms debounce
  }, [onItemsReorder]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div
        className={`sticky top-0 z-40 bg-background border-b border-border p-4 ${
          actorTheme === "gray" ? "bg-gray-50" : "bg-pink-50"
        }`}
      >
        <div className="flex items-center justify-between">
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center cursor-pointer ${
              actorTheme === "gray"
                ? "bg-gray-600 text-white"
                : "bg-pink-600 text-white"
            }`}
            onClick={onProfileClick}
          >
            <User className="w-5 h-5" />
          </div>

          <div className="text-center">
            <h2 className={`${actorTheme === "gray" ? "text-gray-800" : "text-pink-800"}`}>
              {currentActor}'s View
            </h2>
            <div className="flex items-center space-x-4 text-sm text-muted-foreground">
              <span className="text-green-600">✓ {currentActorApprovedCount}</span>
              <span className="text-red-600">✗ {currentActorRejectedCount}</span>
              <span className="text-gray-600">— {currentActorUnvotedCount}</span>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={onViewActivityLog}
              className="p-2"
            >
              <Clock className="w-4 h-4" />
            </Button>

            <Button
              onClick={onAddItem}
              className={`${
                actorTheme === "gray"
                  ? "bg-gray-600 hover:bg-gray-700"
                  : "bg-pink-600 hover:bg-pink-700"
              } text-white`}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add
            </Button>
          </div>
        </div>
      </div>

      {/* Items List */}
      <div className="p-4">
        <Reorder.Group
          axis="y"
          values={localItems.sort((a, b) => a.priority - b.priority)}
          onReorder={(newOrder) => {
            const updatedItems = newOrder.map((item, index) => ({
              ...item,
              priority: index + 1,
            }));
            setLocalItems(updatedItems);
            
            // Debounce the actual save to database
            debouncedSave(updatedItems);
          }}
          className="space-y-3"
        >
          {localItems.map((item) => {
            const votingStatus = getVotingStatus(item);
            const voteResult = getVoteResult(item);

            return (
              <Reorder.Item
                key={item.id}
                value={item}
                onDragStart={() => setIsDragging(true)}
                onDragEnd={() => {
                  setIsDragging(false);
                  // Trigger save after a short delay when dragging ends
                  setTimeout(() => {
                    if (dragTimeoutRef.current) {
                      clearTimeout(dragTimeoutRef.current);
                      const updatedItems = localItems.map((item, index) => ({
                        ...item,
                        priority: index + 1,
                      }));
                      onItemsReorder(updatedItems);
                    }
                  }, 500);
                }}
                className={isDragging ? "z-10" : ""}
              >
                <motion.div
                  layout
                  className={`bg-card border border-border rounded-lg p-4 shadow-sm ${
                    isDragging ? "shadow-lg scale-[1.02]" : ""
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="cursor-grab active:cursor-grabbing">
                      <GripVertical className="w-4 h-4 text-muted-foreground" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2 flex-1 min-w-0">
                          <h4 className="truncate">
                            {item.name}
                          </h4>
                          {item.createdBy === currentActor && (
                            <Crown className="w-3 h-3 text-yellow-600 flex-shrink-0" />
                          )}
                        </div>
                        <div className="flex items-center space-x-1 flex-shrink-0">
                          <Badge
                            variant="secondary"
                            className="text-xs"
                          >
                            {item.type}
                          </Badge>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            {/* Creator indicator */}
                            <div className="text-xs text-muted-foreground">
                              by {item.createdBy}
                            </div>

                            {/* JAY vote */}
                            <div className="flex items-center space-x-1">
                              <User className="w-3 h-3 text-gray-500" />
                              <span
                                className={`text-xs px-1.5 py-0.5 rounded ${
                                  item.votes.JAY === "OK"
                                    ? "bg-green-100 text-green-700"
                                    : item.votes.JAY === "NO"
                                      ? "bg-red-100 text-red-700"
                                      : "bg-gray-100 text-gray-500"
                                }`}
                              >
                                {currentActor === "JAY" 
                                  ? (item.votes.JAY === "OK" ? "👍" : item.votes.JAY === "NO" ? "👎" : "-")
                                  : (item.votes.JAY || "-")
                                }
                              </span>
                            </div>

                            {/* LING vote */}
                            <div className="flex items-center space-x-1">
                              <User className="w-3 h-3 text-pink-500" />
                              <span
                                className={`text-xs px-1.5 py-0.5 rounded ${
                                  item.votes.LING === "OK"
                                    ? "bg-green-100 text-green-700"
                                    : item.votes.LING === "NO"
                                      ? "bg-red-100 text-red-700"
                                      : "bg-gray-100 text-gray-500"
                                }`}
                              >
                                {currentActor === "LING" 
                                  ? (item.votes.LING === "OK" ? "👍" : item.votes.LING === "NO" ? "👎" : "-")
                                  : (item.votes.LING || "-")
                                }
                              </span>
                            </div>

                            {/* Vote result */}
                            {voteResult === "approved" && (
                              <CheckCircle className="w-4 h-4 text-green-600" />
                            )}
                            {voteResult === "rejected" && (
                              <XCircle className="w-4 h-4 text-red-600" />
                            )}
                          </div>

                          {/* Current user voting buttons */}
                          <div className="flex items-center space-x-1">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => onVote(item.id, "NO")}
                              disabled={isLoading}
                              className={`p-1 h-6 w-6 ${
                                item.votes[currentActor] === "NO"
                                  ? "bg-red-100 text-red-600"
                                  : "text-gray-600 hover:bg-red-50 hover:text-red-600"
                              }`}
                            >
                              <ThumbsDown className="w-3 h-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => onVote(item.id, "OK")}
                              disabled={isLoading}
                              className={`p-1 h-6 w-6 ${
                                item.votes[currentActor] === "OK"
                                  ? "bg-green-100 text-green-600"
                                  : "text-gray-600 hover:bg-green-50 hover:text-green-600"
                              }`}
                            >
                              <ThumbsUp className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>

                        <div className="text-xs text-muted-foreground">
                          Priority {item.priority}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </Reorder.Item>
            );
          })}
        </Reorder.Group>

        {isLoading && items.length === 0 && (
          <Card className="p-8 text-center">
            <div className="text-muted-foreground">
              <div className="w-12 h-12 mx-auto mb-4 animate-spin rounded-full border-4 border-gray-300 border-t-gray-600"></div>
              <p>Loading decisions...</p>
            </div>
          </Card>
        )}

        {!isLoading && items.length === 0 && (
          <Card className="p-8 text-center">
            <div className="text-muted-foreground">
              <Plus className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No decision items yet</p>
              <p className="text-sm mt-1">
                Add items to start making decisions together
              </p>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}