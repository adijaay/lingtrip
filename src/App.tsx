import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ActorSelection } from "./components/ActorSelection";
import { Dashboard } from "./components/Dashboard";
import { ActivityLog } from "./components/ActivityLog";
import { AddItemModal } from "./components/AddItemModal";
import { ActorSwitchModal } from "./components/ActorSwitchModal";
import { Toaster } from "sonner@2.0.3";
import { toast } from "sonner@2.0.3";
import { 
  itemsApi, 
  activitiesApi, 
  subscribeToItems, 
  subscribeToActivities 
} from "./utils/supabase/client";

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



interface Activity {
  id: string;
  type: "vote" | "reorder" | "approval";
  actor: "JAY" | "LING";
  itemName: string;
  details: string;
  timestamp: Date;
  status: "accepted" | "rejected" | "pending";
}

type Screen =
  | "actor-selection"
  | "dashboard"
  | "activity-log";

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>(
    "actor-selection",
  );
  const [currentActor, setCurrentActor] = useState<
    "JAY" | "LING" | null
  >(null);
  const [showAddItemModal, setShowAddItemModal] =
    useState(false);
  const [showActorSwitchModal, setShowActorSwitchModal] =
    useState(false);
  const [isRealTimeEnabled, setIsRealTimeEnabled] =
    useState(true);
  const [isLoading, setIsLoading] = useState(false);

  // Initialize items from Supabase
  const [items, setItems] = useState<Item[]>([]);
  const [itemsLoaded, setItemsLoaded] = useState(false);

  const [activities, setActivities] = useState<Activity[]>([]);
  const [isUpdated, setIsUpdated] = useState(true);

  // Load initial data from Supabase
  useEffect(() => {
    const loadData = async () => {
      try {
        console.log('Loading data from Supabase...');
        
        const [itemsData, activitiesData] = await Promise.all([
          itemsApi.getAll(),
          activitiesApi.getAll()
        ]);

        console.log('Loaded items:', itemsData);
        console.log('Loaded activities:', activitiesData);

        // Convert date strings back to Date objects
        const processedItems = itemsData.map((item: any) => ({
          ...item,
          lastModified: new Date(item.lastModified)
        }));

        const processedActivities = activitiesData.map((activity: any) => ({
          ...activity,
          timestamp: new Date(activity.timestamp)
        }));

        setItems(processedItems);
        setActivities(processedActivities);
        setItemsLoaded(true);

        // If no items exist, create sample data
        if (processedItems.length === 0) {
          console.log('No items found, creating sample data...');
          const sampleItems = [
            {
              name: "Menari nari",
              type: "place",
              createdBy: "JAY"
            },
            {
              name: "Berdansa dansa", 
              type: "food",
              createdBy: "LING"
            },
            {
              name: "Pergi ke hutan",
              type: "place", 
              createdBy: "JAY"
            },
            {
              name: "Pergi ke sawah",
              type: "food",
              createdBy: "LING"
            },
            {
              name: "Makan tumpeng bersama",
              type: "place",
              createdBy: "JAY"
            }
          ];

          // Create sample items one by one
          for (const sampleItem of sampleItems) {
            try {
              await itemsApi.create(sampleItem);
            } catch (error) {
              console.error('Error creating sample item:', error);
            }
          }

          // Reload items after creating samples
          const updatedItems = await itemsApi.getAll();
          const processedUpdatedItems = updatedItems.map((item: any) => ({
            ...item,
            lastModified: new Date(item.lastModified)
          }));
          setItems(processedUpdatedItems);
        }
      } catch (error) {
        console.error('Error loading data from Supabase:', error);
        toast.error('Failed to load data', {
          description: 'Using offline mode. Please check your connection.'
        });
        setItemsLoaded(true);
      }
    };

    loadData();
  }, []);

  // Set up real-time subscriptions
  useEffect(() => {
    if (!isRealTimeEnabled || !currentActor || !itemsLoaded || !isUpdated) return;

    console.log('Setting up real-time subscriptions...');

    // Subscribe to items changes
    const unsubscribeItems = subscribeToItems((newItems) => {
      const processedItems = newItems.map((item: any) => ({
        ...item,
        lastModified: new Date(item.lastModified)
      }));
      
      // Use a more robust comparison
      const currentItemsStr = JSON.stringify(items.map(i => ({ id: i.id, votes: i.votes, priority: i.priority })));
      const newItemsStr = JSON.stringify(processedItems.map(i => ({ id: i.id, votes: i.votes, priority: i.priority })));
      
      if (currentItemsStr !== newItemsStr) {
        console.log('Items updated via real-time:', processedItems);
        
        // Find new votes and show notifications
        const currentItemsMap = new Map(items.map(item => [item.id, item]));
        processedItems.forEach(newItem => {
          const oldItem = currentItemsMap.get(newItem.id);
          if (oldItem) {
            // Check for new votes from other actor
            Object.entries(newItem.votes).forEach(([voter, vote]) => {
              if (voter !== currentActor && (!oldItem.votes[voter] || oldItem.votes[voter] !== vote)) {
                const voteIcon = vote === 'OK' ? '👍' : '👎';
                toast.info(`${voter} voted ${voteIcon} for ${newItem.name}`, {
                  description: 'Real-time update'
                });
              }
            });
          }
        });
        
        setItems(processedItems);
      }
    });

    // Subscribe to activities
    const unsubscribeActivities = subscribeToActivities((newActivities) => {
      const processedActivities = newActivities.map((activity: any) => ({
        ...activity,
        timestamp: new Date(activity.timestamp)
      }));
      
      const currentActivitiesStr = JSON.stringify(activities.map(a => a.id).sort());
      const newActivitiesStr = JSON.stringify(processedActivities.map(a => a.id).sort());
      
      if (currentActivitiesStr !== newActivitiesStr) {
        console.log('Activities updated via real-time:', processedActivities);
        setActivities(processedActivities);
      }
    });

    return () => {
      unsubscribeItems();
      unsubscribeActivities();
    };
  }, [currentActor, isRealTimeEnabled, itemsLoaded, items, activities]);

  // Load saved actor from localStorage
  useEffect(() => {
    const savedActor = localStorage.getItem("selectedActor") as
      | "JAY"
      | "LING"
      | null;
    if (savedActor) {
      setCurrentActor(savedActor);
      setCurrentScreen("dashboard");
    }
  }, []);

  const handleActorSelect = (actor: "JAY" | "LING") => {
    setCurrentActor(actor);
    localStorage.setItem("selectedActor", actor);
    setCurrentScreen("dashboard");

    toast.success(`Welcome back, ${actor}!`, {
      description: "Ready to make some decisions together",
    });
  };

  const handleItemsReorder = async (reorderedItems: Item[]) => {
    if (!currentActor || isLoading) return;

    // Update UI immediately for smooth interaction
    const oldItems = [...items];
    const updatedItems = reorderedItems.map((item, index) => ({
      ...item,
      priority: index + 1,
      lastModified: new Date(),
      modifiedBy: currentActor,
    }));

    setIsUpdated(false);
    setItems(updatedItems);

    try {
      setIsLoading(true);
      
      // Sync to database
      const updatePromises = updatedItems.map((item) => 
        itemsApi.update(item.id, {
          priority: item.priority,
          modifiedBy: currentActor
        })
      );

      await Promise.all(updatePromises);

      console.log('Items synced to database', updatePromises);

      // Find which item was dragged and to what position
      let draggedItem = null;
      let fromPosition = -1; 
      let toPosition = -1;

      // Find the item that changed position the most
      for (let i = 0; i < oldItems.length; i++) {
        const oldItem = oldItems[i];
        const newItem = updatedItems.find(item => item.id === oldItem.id);
        if (newItem && Math.abs(oldItem.priority - newItem.priority) > 0) {
          const currentDiff = Math.abs(oldItem.priority - newItem.priority);
          if (!draggedItem || currentDiff > Math.abs(fromPosition - toPosition)) {
            draggedItem = oldItem;
            fromPosition = oldItem.priority;
            toPosition = newItem.priority;
          }
        }
      }

      if (draggedItem) {
        toast.success(`Moved "${draggedItem.name}"`, {
          description: `Position ${fromPosition} → ${toPosition}`,
        });
      } else {
        toast.success("Items reordered", {
          description: "Priority order updated",
        });
      }
    } catch (error) {
      console.error('Error reordering items:', error);
      toast.error('Failed to reorder items', {
        description: 'Please try again'
      });
      // Revert UI on error
      setItems(oldItems);
    } finally {
      setIsUpdated(true);
      setIsLoading(false);
    }
  };

  const handleVote = async (itemId: string, vote: "OK" | "NO") => {
    if (!currentActor || isLoading) return;

    const item = items.find((i) => i.id === itemId);
    if (!item) return;

    // Update UI immediately for responsive feedback
    const updatedItems = items.map((item) => {
      if (item.id === itemId) {
        return {
          ...item,
          votes: {
            ...item.votes,
            [currentActor]: vote,
          },
          lastModified: new Date(),
          modifiedBy: currentActor,
        };
      }
      return item;
    });

    setItems(updatedItems);

    try {
      setIsLoading(true);
      
      // Submit vote and wait for completion
      await itemsApi.vote(itemId, currentActor, vote);
      
      toast.success(`Voted ${vote} for ${item.name}`, {
        description: "Your vote has been recorded and synced",
      });
      
      // Return success to indicate completion
      return Promise.resolve();
    } catch (error) {
      console.error('Error voting:', error);
      toast.error('Failed to record vote', {
        description: 'Please try again'
      });
      // Revert UI on error
      setItems(items);
      throw error; // Re-throw to handle in SwipeVoting
    } finally {
      setIsLoading(false);
    }
  };



  const handleClearActivityLog = () => {
    // Clear local activity log (server maintains full history)
    setActivities([]);
    toast.success("Activity log cleared locally");
  };

  const handleAddItem = async (name: string, type: "place" | "food") => {
    if (!currentActor || isLoading) return;

    try {
      setIsLoading(true);
      const newItem = {
        name,
        type,
        createdBy: currentActor
      };

      await itemsApi.create(newItem);

      toast.success(`Added "${name}"`, {
        description: `New ${type} item created and synced`,
      });
    } catch (error) {
      console.error('Error adding item:', error);
      toast.error('Failed to add item', {
        description: 'Please try again'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleActorSwitch = (newActor: "JAY" | "LING") => {
    setCurrentActor(newActor);
    localStorage.setItem("selectedActor", newActor);

    toast.success(`Switched to ${newActor}`, {
      description: "Your perspective has been updated",
    });
  };

  if (!currentActor) {
    return <ActorSelection onActorSelect={handleActorSelect} />;
  }

  return (
    <div className="min-h-screen bg-background">
      <AnimatePresence mode="wait">
        {currentScreen === "dashboard" && (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <Dashboard
              currentActor={currentActor}
              items={items}
              onItemsReorder={handleItemsReorder}
              onVote={handleVote}
              onViewActivityLog={() =>
                setCurrentScreen("activity-log")
              }
              onAddItem={() => setShowAddItemModal(true)}
              onProfileClick={() =>
                setShowActorSwitchModal(true)
              }
              isLoading={!itemsLoaded || isLoading}
            />
          </motion.div>
        )}



        {currentScreen === "activity-log" && (
          <motion.div
            key="activity-log"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.3 }}
          >
            <ActivityLog
              currentActor={currentActor}
              activities={activities}
              onBack={() => setCurrentScreen("dashboard")}
              onClearLog={handleClearActivityLog}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: {
            background: "var(--background)",
            color: "var(--foreground)",
            border: "1px solid var(--border)",
          },
        }}
      />

      {/* Modals */}
      <AddItemModal
        isOpen={showAddItemModal}
        onClose={() => setShowAddItemModal(false)}
        onAddItem={handleAddItem}
        currentActor={currentActor!}
        isLoading={isLoading}
      />

      <ActorSwitchModal
        isOpen={showActorSwitchModal}
        onClose={() => setShowActorSwitchModal(false)}
        currentActor={currentActor!}
        onActorSwitch={handleActorSwitch}
      />
    </div>
  );
}