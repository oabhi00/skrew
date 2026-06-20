"use client";
import React, { useEffect, useState, useRef } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../firebase";
import LoginForm from "../LoginForm";
import InventoryCard from "../InventoryCard";
import { db } from "../firebase";
import { ref, get, update, serverTimestamp } from "firebase/database";
import AddInventoryModal from "../AddInventoryModal";
import {
  ref as dbRef,
  set as dbSet,
  get as dbGet,
  update as dbUpdate,
  onValue,
} from "firebase/database";
import { v4 as uuidv4 } from "uuid";
import * as ExcelJS from "exceljs";
import ConsumeInventoryModal from "../ConsumeInventoryModal";
import { BarcodeModal } from "../ConsumeInventoryModal";
import BarcodeScanner from "../BarcodeScanner";
import EditInventoryModal from "../EditInventoryModal";
import UsageTrendsModal from "../UsageTrendsModal";
import AccountControlModal from "../AccountControlModal";
import ResetConfirmationModal from "../ResetConfirmationModal";
import Footer from "../components/Footer";
import FolderManagementModal from "../FolderManagementModal";
import { Menu } from "@headlessui/react";
import {
  PlusIcon,
  FolderIcon,
  UserGroupIcon,
  ChartBarIcon,
  DocumentArrowDownIcon,
  ArrowRightOnRectangleIcon,
  CubeIcon,
  Squares2X2Icon,
  CurrencyRupeeIcon,
  UserIcon,
  TrashIcon,
  PencilIcon,
} from "@heroicons/react/24/outline";
import InitialLoadingScreen from "../InitialLoadingScreen";
import NamePromptModal from "../NamePromptModal";
import Sidebar from "../Sidebar";
import { logActivity } from "../firebase";
import FolderTree from "../FolderTree";

// Helper to format date/time as '24-June-2025 at 11:59pm'
function formatDateTime(date = new Date()) {
  const d = typeof date === "string" ? new Date(date) : date;
  const day = d.getDate();
  const month = d.toLocaleString("default", { month: "long" });
  const year = d.getFullYear();
  let hours = d.getHours();
  const mins = d.getMinutes().toString().padStart(2, "0");
  const ampm = hours >= 12 ? "pm" : "am";
  hours = hours % 12;
  hours = hours ? hours : 12;
  return `${day}-${month}-${year} at ${hours}:${mins}${ampm}`;
}

// Helper to get user display name and role
function getUserDisplay(users, uid) {
  const u = users[uid];
  if (!u) return "Unknown";
  return `${u.name || u.email?.split("@")[0] || "User"} (${
    u.isMaster ? "Master" : "Slave"
  })`;
}

// FadeInOnScroll component
function FadeInOnScroll({ children, delay = 0 }) {
  const ref = useRef();
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new window.IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      style={{
        transition:
          "opacity 0.7s cubic-bezier(.4,0,.2,1), transform 0.7s cubic-bezier(.4,0,.2,1)",
        transitionDelay: `${delay}ms`,
        opacity: visible ? 1 : 0,
        transform: visible ? "none" : "translateY(32px)",
      }}
    >
      {children}
    </div>
  );
}

const jainQuotes = [
  {
    quote: "Live and let live - the fundamental principle of Jainism",
    author: "Jain Philosophy",
  },
  {
    quote:
      "In happiness and suffering, in joy and grief, we should regard all creatures as we regard our own self",
    author: "Lord Mahavira",
  },
  {
    quote: "Non-violence and kindness to living beings is kindness to oneself",
    author: "Jain Sutra",
  },
  {
    quote: "Every soul is in itself absolutely omniscient and blissful",
    author: "Jain Philosophy",
  },
  {
    quote: "Forgiveness is the ornament of the brave",
    author: "Jain Teaching",
  },
];

// Helper to count items in a folder (including subfolders)
function countItemsInFolder(folderPath, hierarchy) {
  if (!hierarchy[folderPath]) return 0;
  let count = hierarchy[folderPath].items.length;
  for (const child of hierarchy[folderPath].children) {
    count += countItemsInFolder(child.path, hierarchy);
  }
  return count;
}

// Recursive FolderTree component
// Remove the FolderTree component definition from this file.

export default function SkrewPage() {
  const [user, setUser] = useState(null);
  const [isMaster, setIsMaster] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showInitialLoading, setShowInitialLoading] = useState(true);
  const [inventory, setInventory] = useState([]);
  const [users, setUsers] = useState({});
  const [usersLoading, setUsersLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [consumeModalOpen, setConsumeModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scannerError, setScannerError] = useState("");
  const [barcodeModalOpen, setBarcodeModalOpen] = useState(false);
  const [barcodeModalItem, setBarcodeModalItem] = useState(null);
  const [showTrendsModal, setShowTrendsModal] = useState(false);
  const [showAccountControl, setShowAccountControl] = useState(false);
  const [currentQuoteIndex, setCurrentQuoteIndex] = useState(0);
  const [expandedFolders, setExpandedFolders] = useState({});
  const [editingFolder, setEditingFolder] = useState(null);
  const [newFolderName, setNewFolderName] = useState("");
  const [parentFolder, setParentFolder] = useState(null);
  const [folders, setFolders] = useState({});
  const [isFolderManagementOpen, setIsFolderManagementOpen] = useState(false);
  const [showNamePrompt, setShowNamePrompt] = useState(false);
  const [userName, setUserName] = useState("");
  const [moveFolderModalOpen, setMoveFolderModalOpen] = useState(false);
  const [itemToMove, setItemToMove] = useState(null);

  const [selectedFolder, setSelectedFolder] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [mainFolderName, setMainFolderName] = useState("Inventory");
  const [selectedView, setSelectedView] = useState("dashboard"); // 'dashboard' or folder name
  const [activityLogs, setActivityLogs] = useState([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const [dashboardView, setDashboardView] = useState("dashboard"); // 'dashboard', 'all-items', 'folders'
  const [headerSearch, setHeaderSearch] = useState("");
  const [headerSearchResults, setHeaderSearchResults] = useState([]);
  const [headerSearchActive, setHeaderSearchActive] = useState(false);
  const headerSearchRef = useRef();
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState("");
  const [importSuccess, setImportSuccess] = useState("");
  const [folderModalOpen, setFolderModalOpen] = useState(false);
  const [modalFolderPath, setModalFolderPath] = useState("");
  const [deleteFolderModal, setDeleteFolderModal] = useState({
    open: false,
    folderId: "",
    moveToRoot: true,
  });
  const [newFolderModal, setNewFolderModal] = useState({
    open: false,
    parentId: null,
    folderName: "",
  });
  const [renameFolderModal, setRenameFolderModal] = useState({
    open: false,
    folderId: null,
    folderName: "",
  });
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [itemToEdit, setItemToEdit] = useState(null);
  const [itemsWithoutPriceModalOpen, setItemsWithoutPriceModalOpen] =
    useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);


  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // Fetch user data from DB
        const userRef = ref(db, `users/${user.uid}`);
        const snap = await get(userRef);
        const userData = snap.val();

        if (!userData) {
          // User doesn't exist in database, sign them out
          console.log("User not found in database, signing out");
          await signOut(auth);
          setUser(null);
          setIsMaster(null);
          setUserName("");
          setLoading(false);
          return;
        }

        // Check if user is approved
        if (!userData.isApproved) {
          console.log("User not approved, signing out");
          await signOut(auth);
          setUser(null);
          setIsMaster(null);
          setUserName("");
          setLoading(false);
          return;
        }

        // Check if user is rejected
        if (userData.isRejected) {
          console.log("User is rejected, signing out");
          await signOut(auth);
          setUser(null);
          setIsMaster(null);
          setUserName("");
          setLoading(false);
          return;
        }

        // User is approved, proceed
        if (userData) {
          setUserName(userData.name || "");
          if (!userData.name) {
            setShowNamePrompt(true);
          }
        }

        setUser(user);
        setIsMaster(userData?.isMaster || false);
      } else {
        setUser(null);
        setIsMaster(null);
        setUserName("");
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Fetch users on mount and whenever needed
  useEffect(() => {
    const fetchUsers = async () => {
      setUsersLoading(true);
      const usersSnap = await get(ref(db, "users"));
      const usersData = usersSnap.exists() ? usersSnap.val() : {};
      setUsers(usersData);
      setUsersLoading(false);
    };
    fetchUsers();
  }, []);

  // Fetch inventory and folders after users are loaded
  useEffect(() => {
    if (!user || usersLoading) return;
    const fetchData = async () => {
      try {
        const [invSnap, foldersSnap] = await Promise.all([
          get(ref(db, "inventory")),
          get(ref(db, "folders")),
        ]);
        const invData = invSnap.exists() ? invSnap.val() : {};
        let foldersData = foldersSnap.exists() ? foldersSnap.val() : {};
        // Remove any old string-based folders and ensure Drone Rangers exists with UUID
        const cleanedFoldersData = {};
        let droneRangersExists = false;

        Object.entries(foldersData).forEach(([id, folder]) => {
          if (folder && folder.name === "Drone Rangers") {
            if (!droneRangersExists) {
              // Keep the first Drone Rangers folder we find
              cleanedFoldersData[id] = {
                ...folder,
                id: id, // Ensure the id is set correctly
                parent: folder.parent || null,
              };
              droneRangersExists = true;
            }
            // Remove any duplicate Drone Rangers folders
          } else if (folder && folder.name !== "hello") {
            // Keep all other folders except 'hello'
            cleanedFoldersData[id] = {
              ...folder,
              id: id, // Ensure the id is set correctly
              parent: folder.parent || null,
            };
          }
        });

        // Ensure Drone Rangers root folder exists
        if (!droneRangersExists) {
          const droneRangersId = "5e009ecd-3f56-4423-a96e-97b1373a5884"; // Use the known UUID
          cleanedFoldersData[droneRangersId] = {
            name: "Drone Rangers",
            createdAt: serverTimestamp(),
            createdBy: user.uid,
            parent: null,
            isDeletable: false,
          };
        }

        foldersData = cleanedFoldersData;

        const updatedInventory = Object.entries(invData).map(([id, item]) => ({
          id,
          ...item,
          lastUpdatedByName:
            users[item.lastUpdatedBy]?.name ||
            users[item.lastUpdatedBy]?.email?.split("@")[0] ||
            "Unknown",
        }));
        setInventory(updatedInventory);
        setFolders(foldersData);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching data:", error);
        setLoading(false);
      }
    };
    fetchData();
  }, [user, usersLoading]);

  useEffect(() => {
    let interval;
    if (loading) {
      interval = setInterval(() => {
        setCurrentQuoteIndex((prev) => (prev + 1) % jainQuotes.length);
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const handleLoginSuccess = (user, isMaster) => {
    setUser(user);
    setIsMaster(isMaster);
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem("isMaster", isMaster ? "true" : "false");
    }
  };

  const handleNameSubmit = async (name) => {
    setUserName(name);
    setShowNamePrompt(false);

    // Update users state to reflect the new name
    setUsers((prev) => ({
      ...prev,
      [user.uid]: {
        ...prev[user.uid],
        name,
      },
    }));
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      window.sessionStorage.removeItem("isMaster");
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  useEffect(() => {
    // On mount, if user is logged in, try to get isMaster from sessionStorage
    if (user && isMaster === null && typeof window !== "undefined") {
      const val = window.sessionStorage.getItem("isMaster");
      if (val === "true") setIsMaster(true);
      else if (val === "false") setIsMaster(false);
    }
  }, [user, isMaster]);

  // Add inventory item handler
  const handleAddInventory = async (item) => {
    try {
      setShowAddModal(false);
      const now = new Date();
      const userDisplay = getUserDisplay(users, user.uid);
      if (item.updateOnly && item.id) {
        // Update count for existing item
        const itemRef = dbRef(db, `inventory/${item.id}`);
        const itemSnap = await dbGet(itemRef);
        const itemData = itemSnap.exists() ? itemSnap.val() : item;
        const newQty = Number(item.quantity);
        const logMsg = `${userDisplay} added ${
          newQty - Number(itemData.quantity)
        } units to ${itemData.name} on ${formatDateTime(now)}`;
        const updatedLogs = Array.isArray(itemData.logs)
          ? [...itemData.logs, logMsg]
          : [logMsg];
        await dbSet(itemRef, {
          ...itemData,
          quantity: newQty,
          lastUpdatedOn: now.toISOString().slice(0, 10),
          lastUpdatedBy: user.uid,
          logs: updatedLogs,
        });
        await logActivity({
          user: userDisplay,
          action: "updated",
          type: "item",
          name: itemData.name,
          context: "added quantity",
          folder: itemData.folder || "Drone Rangers",
          date: now.toISOString(),
        });
      } else {
        // Add new item
        const id = uuidv4();
        const logMsg = `${userDisplay} created inventory item ${
          item.name
        } with ${item.threshold} threshold quantity, ${
          item.quantity
        } actual quantity on ${formatDateTime(now)}`;
        const newItem = {
          ...item,
          lastUpdatedOn: now.toISOString().slice(0, 10),
          lastUpdatedBy: user.uid,
          logs: [logMsg],
        };

        // Handle folder assignment - if folder name is provided, find the folderId
        if (item.folder) {
          const folderId = Object.entries(folders).find(
            ([id, folder]) => folder.name === item.folder
          )?.[0];
          if (folderId) {
            newItem.folderId = folderId;
          }
          // Update the item in database with folderId
          await dbSet(dbRef(db, `inventory/${id}`), newItem);
        } else {
          await dbSet(dbRef(db, `inventory/${id}`), newItem);
        }
        await logActivity({
          user: userDisplay,
          action: "created",
          type: "item",
          name: item.name,
          context: "in",
          folder: item.folderId
            ? folders[item.folderId]?.name || "Drone Rangers"
            : "Drone Rangers",
          date: now.toISOString(),
        });
      }
      // Refresh inventory
      const invSnap = await get(ref(db, "inventory"));
      const invData = invSnap.exists() ? invSnap.val() : {};
      const invArr = Object.entries(invData).map(([id, item]) => ({
        id,
        ...item,
        lastUpdatedByName:
          users[item.lastUpdatedBy]?.name ||
          users[item.lastUpdatedBy]?.email?.split("@")[0] ||
          "Unknown",
      }));
      setInventory(invArr);
    } catch (error) {
      console.error("Error adding inventory item:", error);
      setShowAddModal(true);
      alert("Failed to add inventory item. Please try again.");
    }
  };

  // Export inventory as Excel
  const handleExportExcel = async () => {
    if (!inventory.length) return;

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Inventory");

    // Add headers
    worksheet.columns = [
      { header: "Name", key: "name", width: 20 },
      { header: "Quantity", key: "quantity", width: 10 },
      { header: "Threshold Quantity", key: "threshold", width: 15 },
      { header: "Last Updated On", key: "lastUpdatedOn", width: 15 },
      { header: "Last Updated By", key: "lastUpdatedBy", width: 20 },
    ];

    // Add data
    inventory.forEach((item) => {
      worksheet.addRow({
        name: item.name,
        quantity: item.quantity,
        threshold: item.threshold || "",
        lastUpdatedOn: item.lastUpdatedOn,
        lastUpdatedBy: item.lastUpdatedByName,
      });
    });

    // Generate and save file
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "inventory.xlsx";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // Consume or return inventory handler
  const handleConsume = async (qty, isReturn = false) => {
    setConsumeModalOpen(false);
    if (!selectedItem) return;
    const itemRef = dbRef(db, `inventory/${selectedItem.id}`);
    const userConsumptionRef = dbRef(
      db,
      `consumption/${selectedItem.id}/${user.uid}`
    );

    try {
      // Fetch latest item and user consumption data
      const [itemSnap, consumptionSnap] = await Promise.all([
        dbGet(itemRef),
        dbGet(userConsumptionRef),
      ]);

      const itemData = itemSnap.exists() ? itemSnap.val() : selectedItem;
      const userConsumption = consumptionSnap.exists()
        ? consumptionSnap.val()
        : { total: 0 };

      // Validate return quantity
      if (isReturn && qty > userConsumption.total) {
        throw new Error(
          `You can only return up to ${userConsumption.total} items that you've taken`
        );
      }

      const now = new Date();
      const userDisplay = getUserDisplay(users, user.uid);
      const logMsg = `${userDisplay} ${
        isReturn ? "returned" : "consumed"
      } ${qty} units of the item on ${formatDateTime(now)}.`;
      const updatedLogs = Array.isArray(itemData.logs)
        ? [...itemData.logs, logMsg]
        : [logMsg];

      // Update item quantity
      const updated = {
        ...itemData,
        quantity: itemData.quantity + (isReturn ? qty : -qty),
        lastUpdatedOn: now.toISOString().slice(0, 10),
        lastUpdatedBy: user.uid,
        logs: updatedLogs,
      };

      // Update user's consumption record
      const updatedConsumption = {
        total: userConsumption.total + (isReturn ? -qty : qty),
        lastUpdated: now.toISOString(),
        userName:
          users[user.uid]?.name ||
          users[user.uid]?.email?.split("@")[0] ||
          "Unknown",
      };

      // Only keep consumption record if total is > 0
      const updates = {
        [`inventory/${selectedItem.id}`]: updated,
        [`consumption/${selectedItem.id}/${user.uid}`]:
          updatedConsumption.total > 0 ? updatedConsumption : null,
      };

      // Perform both updates atomically
      await update(ref(db), updates);

      // Log activity
      await logActivity({
        user: userDisplay,
        action: isReturn ? "returned" : "consumed",
        type: "item",
        name: itemData.name,
        context: isReturn ? "to" : "from",
        folder: itemData.folder || "Drone Rangers",
        date: now.toISOString(),
      });

      // Refresh inventory
      const invSnap = await get(ref(db, "inventory"));
      const invData = invSnap.exists() ? invSnap.val() : {};
      const invArr = Object.entries(invData).map(([id, item]) => ({
        id,
        ...item,
        lastUpdatedByName:
          users[item.lastUpdatedBy]?.name ||
          users[item.lastUpdatedBy]?.email?.split("@")[0] ||
          "Unknown",
      }));
      setInventory(invArr);
      setSelectedItem(null);
    } catch (error) {
      console.error("Error updating inventory:", error);
      alert(error.message);
    }
  };

  // Add this function to get user's consumption for an item
  const getUserConsumption = async (itemId, userId) => {
    try {
      const consumptionRef = dbRef(db, `consumption/${itemId}/${userId}`);
      const snap = await dbGet(consumptionRef);
      return snap.exists() ? snap.val().total : 0;
    } catch (error) {
      console.error("Error fetching user consumption:", error);
      return 0;
    }
  };

  // Open barcode modal for an item
  const handleShowBarcode = (item) => {
    setConsumeModalOpen(false);
    setTimeout(() => {
      setBarcodeModalItem(item);
      setBarcodeModalOpen(true);
    }, 200); // allow modal close animation
  };
  const handleCloseBarcode = () => {
    setBarcodeModalOpen(false);
    setBarcodeModalItem(null);
  };

  // Handle QR scan result
  const handleScan = (data) => {
    if (!data) return;
    let text = typeof data === "string" ? data : data.text;
    if (text) {
      try {
        const url = new URL(text);
        if ((url.pathname === "/skrew/item" || url.pathname === "/item") && url.searchParams.has("id")) {
          const itemId = url.searchParams.get("id");
          const found = inventory.find((item) => item.id === itemId);
          if (found) {
            setSelectedItem(found);
            setConsumeModalOpen(true);
            setScannerOpen(false);
            setScannerError("");
            return;
          } else {
            setScannerError("Item not found in inventory.");
          }
        } else {
          setScannerError("Invalid barcode format.");
        }
      } catch (e) {
        setScannerError("Invalid barcode.");
      }
    }
  };
  const handleScanError = (err) => {
    setScannerError("Camera error: " + (err?.message || err));
  };

  // Group inventory items by folder
  const inventoryByFolder = inventory.reduce((acc, item) => {
    const folderName = item.folderId
      ? folders[item.folderId]?.name || "Unknown"
      : "Drone Rangers";
    if (!acc[folderName]) {
      acc[folderName] = [];
    }
    acc[folderName].push(item);
    return acc;
  }, {});

  // Toggle folder expansion
  const toggleFolder = (folderId) => {
    setExpandedFolders((prev) => ({
      ...prev,
      [folderId]: !prev[folderId],
    }));
  };

  // Add this function to fetch folders and inventory
  const refreshData = async () => {
    try {
      setLoading(true);
      // Fetch users
      const usersSnap = await get(ref(db, "users"));
      const usersData = usersSnap.exists() ? usersSnap.val() : {};
      setUsers(usersData);

      // Fetch inventory
      const invSnap = await get(ref(db, "inventory"));
      const invData = invSnap.exists() ? invSnap.val() : {};
      const invArr = Object.entries(invData).map(([id, item]) => ({
        id,
        ...item,
        lastUpdatedByName:
          usersData[item.lastUpdatedBy]?.name ||
          usersData[item.lastUpdatedBy]?.email?.split("@")[0] ||
          "Unknown",
      }));
      setInventory(invArr);
      setLoading(false);
    } catch (error) {
      console.error("Error refreshing data:", error);
      setLoading(false);
    }
  };

  const createNewFolder = async (name, parentId = null) => {
    const trimmedName = name.trim();
    if (!trimmedName || !isMaster) return;

    // Check if folder name already exists at the same level
    const existingFolders = Object.values(folders);
    const hasConflict = existingFolders.some(
      (folder) => folder.name === trimmedName && folder.parent === parentId
    );

    if (hasConflict) {
      alert("A folder with this name already exists at this level.");
      return;
    }

    try {
      const folderId = uuidv4();
      const newFolder = {
        name: trimmedName,
        parent: parentId,
        isDeletable: true,
        createdAt: serverTimestamp(),
        createdBy: user.uid,
      };

      await dbSet(dbRef(db, `folders/${folderId}`), newFolder);

      // Update local state
      setFolders((prev) => ({
        ...prev,
        [folderId]: newFolder,
      }));

      await logActivity({
        user: getUserDisplay(users, user.uid),
        action: "created",
        type: "folder",
        name: trimmedName,
        context: "in",
        folder: parentId ? folders[parentId]?.name || "unknown" : "root",
        date: new Date().toISOString(),
      });

      setNewFolderName("");
      setExpandedFolders((prev) => ({
        ...prev,
        [folderId]: true,
        [parentId]: true,
      }));
    } catch (error) {
      console.error("Error creating folder:", error);
      alert(`Failed to create folder: ${error.message}`);
    }
  };

  const handleRenameFolder = async (folderId, newName) => {
    if (!newName.trim() || !isMaster) return;

    const trimmedNewName = newName.trim();
    const folder = folders[folderId];

    if (!folder || folder.name === trimmedNewName) return;

    // Check if folder is deletable (renameable)
    if (folder.isDeletable === false) {
      alert("This folder cannot be renamed.");
      return;
    }

    // Check if name already exists at same level
    const existingFolders = Object.values(folders);
    const hasConflict = existingFolders.some(
      (f) =>
        f.name === trimmedNewName &&
        f.parent === folder.parent &&
        f.id !== folderId
    );

    if (hasConflict) {
      alert("A folder with this name already exists at this level.");
      return;
    }

    try {
      await dbSet(dbRef(db, `folders/${folderId}`), {
        ...folder,
        name: trimmedNewName,
      });

      // Update local state
      setFolders((prev) => ({
        ...prev,
        [folderId]: { ...prev[folderId], name: trimmedNewName },
      }));

      await logActivity({
        user: getUserDisplay(users, user.uid),
        action: "renamed",
        type: "folder",
        name: folder.name,
        context: "to",
        folder: trimmedNewName,
        date: new Date().toISOString(),
      });

      setEditingFolder(null);
      setNewFolderName("");
    } catch (error) {
      console.error("Error renaming folder:", error);
      alert(`Failed to rename folder: ${error.message}`);
    }
  };

  // Helper function to get folder hierarchy
  const getFolderHierarchy = () => {
    const hierarchy = {};

    // First pass: create all folder nodes
    Object.entries(folders).forEach(([id, data]) => {
      if (!data) return;
      hierarchy[id] = {
        ...data,
        id,
        children: [],
        items: [],
      };
    });

    // Second pass: build parent-child relationships
    Object.values(hierarchy).forEach((folder) => {
      if (folder.parent && hierarchy[folder.parent]) {
        hierarchy[folder.parent].children.push(folder);
      }
    });

    // Add items to their respective folders using folderId
    inventory.forEach((item) => {
      const folderId = item.folderId || null;
      if (folderId && hierarchy[folderId]) {
        hierarchy[folderId].items.push(item);
      } else if (!folderId) {
        // Items without folderId go to Drone Rangers root
        const droneRangersId = Object.entries(folders).find(
          ([id, folder]) => folder.name === "Drone Rangers" && !folder.parent
        )?.[0];
        if (droneRangersId && hierarchy[droneRangersId]) {
          hierarchy[droneRangersId].items.push(item);
        }
      }
    });

    // Get root folders (no parent or parent doesn't exist)
    const rootFolders = Object.values(hierarchy).filter(
      (folder) => !folder.parent || !hierarchy[folder.parent]
    );

    return { hierarchy, rootFolders };
  };

  const handleMoveFolder = (item) => {
    setItemToMove(item);
    // Find the folder ID by folderId
    const folderId =
      item.folderId ||
      Object.entries(folders).find(
        ([id, folder]) => folder.name === "Drone Rangers" && !folder.parent
      )?.[0];
    setSelectedFolder(folderId);
    setMoveFolderModalOpen(true);
  };

  const handleDirectMoveFolder = async (
    item,
    targetFolderId,
    targetFolderName
  ) => {
    if (!item || !targetFolderId) return;

    try {
      await update(ref(db, `inventory/${item.id}`), {
        folderId: targetFolderId,
      });
      await logActivity({
        user: getUserDisplay(users, user.uid),
        action: "moved",
        type: "item",
        name: item.name,
        context: "to",
        folder: targetFolderName,
        date: new Date().toISOString(),
      });

      // Refresh inventory
      const invSnap = await get(ref(db, "inventory"));
      const invData = invSnap.exists() ? invSnap.val() : {};
      const invArr = Object.entries(invData).map(([id, item]) => ({
        id,
        ...item,
        lastUpdatedByName:
          users[item.lastUpdatedBy]?.name ||
          users[item.lastUpdatedBy]?.email?.split("@")[0] ||
          "Unknown",
      }));
      setInventory(invArr);
    } catch (error) {
      alert("Failed to move item: " + error.message);
    }
  };

  const handleMoveFolderConfirm = async () => {
    if (!itemToMove || !selectedFolder) return;
    try {
      await update(ref(db, `inventory/${itemToMove.id}`), {
        folderId: selectedFolder,
      });
      await logActivity({
        user: getUserDisplay(users, user.uid),
        action: "moved",
        type: "item",
        name: itemToMove.name,
        context: "to",
        folder: folders[selectedFolder]?.name || "Unknown",
        date: new Date().toISOString(),
      });
      setMoveFolderModalOpen(false);
      setItemToMove(null);
      setSelectedFolder(null);
      // Refresh inventory
      const invSnap = await get(ref(db, "inventory"));
      const invData = invSnap.exists() ? invSnap.val() : {};
      const invArr = Object.entries(invData).map(([id, item]) => ({
        id,
        ...item,
        lastUpdatedByName:
          users[item.lastUpdatedBy]?.name ||
          users[item.lastUpdatedBy]?.email?.split("@")[0] ||
          "Unknown",
      }));
      setInventory(invArr);
    } catch (error) {
      alert("Failed to move item: " + error.message);
    }
  };

  useEffect(() => {
    if (selectedView === "dashboard") {
      setLogsLoading(true);
      const logsRef = dbRef(db, "logs");
      const unsubscribe = onValue(logsRef, (snapshot) => {
        const logsData = snapshot.exists() ? snapshot.val() : {};
        // Convert to array, sort by date desc
        const logsArr = Object.values(logsData)
          .map((log) => ({ ...log }))
          .sort((a, b) => new Date(b.date) - new Date(a.date));
        setActivityLogs(logsArr);
        setLogsLoading(false);
      });
      return () => unsubscribe();
    }
  }, [selectedView]);

  // Export as Excel logic
  const handleExportExcelSidebar = async () => {
    if (!inventory.length) return;
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Inventory");
    worksheet.columns = [
      { header: "Name", key: "name", width: 20 },
      { header: "Quantity", key: "quantity", width: 10 },
      { header: "Threshold Quantity", key: "threshold", width: 15 },
      { header: "Folder", key: "folder", width: 20 },
      { header: "Last Updated On", key: "lastUpdatedOn", width: 15 },
      { header: "Last Updated By", key: "lastUpdatedBy", width: 20 },
    ];
    inventory.forEach((item) => {
      worksheet.addRow({
        name: item.name,
        quantity: item.quantity,
        threshold: item.threshold || "",
        folder: item.folderId
          ? folders[item.folderId]?.name || "Unknown"
          : "Drone Rangers",
        lastUpdatedOn: item.lastUpdatedOn,
        lastUpdatedBy: item.lastUpdatedByName,
      });
    });
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "inventory.xlsx";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // Import Excel logic
  const handleImportExcel = async (file) => {
    setImporting(true);
    setImportError("");
    setImportSuccess("");
    try {
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(await file.arrayBuffer());
      const worksheet =
        workbook.getWorksheet("Inventory") || workbook.worksheets[0];
      const rows = [];
      worksheet.eachRow((row, rowNumber) => {
        if (rowNumber === 1) return; // skip header
        const [
          name,
          quantity,
          threshold,
          folder,
          lastUpdatedOn,
          lastUpdatedBy,
        ] = row.values.slice(1);
        rows.push({
          name,
          quantity,
          threshold,
          folder,
          lastUpdatedOn,
          lastUpdatedBy,
        });
      });
      // Add each item to inventory
      for (const row of rows) {
        if (!row.name) continue;
        const id = uuidv4();
        const now = new Date();
        const newItem = {
          name: row.name,
          quantity: Number(row.quantity) || 0,
          threshold: Number(row.threshold) || 0,
          folder: row.folder || "Drone Rangers",
          lastUpdatedOn: row.lastUpdatedOn || now.toISOString().slice(0, 10),
          lastUpdatedBy: user.uid,
          logs: [
            `${userName || user.email?.split("@")[0]} imported item ${
              row.name
            } from Excel on ${formatDateTime(now)}`,
          ],
        };
        await dbSet(dbRef(db, `inventory/${id}`), newItem);
      }
      setImportSuccess("Import successful!");
      setTimeout(() => setImportModalOpen(false), 1500);
    } catch (err) {
      setImportError("Failed to import: " + err.message);
    } finally {
      setImporting(false);
    }
  };

  // Real-time search effect
  useEffect(() => {
    if (!headerSearch.trim()) {
      setHeaderSearchResults([]);
      return;
    }
    const q = headerSearch.trim().toLowerCase();
    setHeaderSearchResults(
      inventory.filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          (() => {
            const folderName = item.folderId
              ? folders[item.folderId]?.name || ""
              : "Drone Rangers";
            return folderName.toLowerCase().includes(q);
          })()
      )
    );
  }, [headerSearch, inventory]);

  // Handle removing inventory items
  const handleRemoveItem = async (itemId) => {
    // Allow both master and slave to remove items
    
    const item = inventory.find(item => item.id === itemId);
    if (!item) return;

    if (window.confirm(`Are you sure you want to delete "${item.name}" from inventory? This action cannot be undone.`)) {
      try {
        const updates = {};
        
        // Remove the inventory item
        updates[`inventory/${itemId}`] = null;
        
        // Remove consumption records for this item
        updates[`consumption/${itemId}`] = null;
        
        await update(ref(db), updates);
        
        await logActivity({
          user: getUserDisplay(users, user.uid),
          action: "deleted",
          type: "inventory",
          name: item.name,
          context: "permanently removed from inventory",
          folder: folders[item.folderId]?.name || "Unknown",
          date: new Date().toISOString(),
        });
        
        // Refresh inventory data
        const invSnap = await get(ref(db, "inventory"));
        const invData = invSnap.exists() ? invSnap.val() : {};
        const updatedInventory = Object.entries(invData).map(([id, item]) => ({
          id,
          ...item,
          lastUpdatedByName: users[item.lastUpdatedBy]?.name || "Unknown",
        }));
        setInventory(updatedInventory);
        
        alert(`"${item.name}" has been successfully deleted from inventory.`);
      } catch (error) {
        console.error("Error deleting item:", error);
        alert("Failed to delete item. Please try again.");
      }
    }
  };

  // Fallback for handleRemoveItem if not defined
  const safeHandleRemoveItem =
    typeof handleRemoveItem === "function" ? handleRemoveItem : () => {};

  // Handle resetting all data
  const handleResetAllData = async () => {
    if (!isMaster) return;
    
    setResetLoading(true);
    try {
      const updates = {};
      
      // Remove all inventory items
      updates['inventory'] = null;
      
      // Remove all consumption records
      updates['consumption'] = null;
      
      // Remove all activity logs
      updates['logs'] = null;
      
      // Remove all folders (except the main folder)
      const folderUpdates = {};
      Object.keys(folders).forEach(folderId => {
        if (folderId !== 'main' && folders[folderId]) { // Keep the main folder and check if folder exists
          folderUpdates[`folders/${folderId}`] = null;
        }
      });
      
      // Merge folder updates with main updates
      Object.assign(updates, folderUpdates);
      
      // Log the reset action BEFORE deleting logs
      await logActivity({
        user: getUserDisplay(users, user.uid),
        action: "reset",
        type: "system",
        name: "All Data",
        context: "permanently deleted all inventory, consumption records, logs, and folders",
        folder: "System",
        date: new Date().toISOString(),
      });
      
      await update(ref(db), updates);
      
      // Reset local state
      setInventory([]);
      setActivityLogs([]);
      setFolders({ main: { name: "Drone Rangers", isDeletable: false } });
      setExpandedFolders({});
      
      setResetModalOpen(false);
      alert("All data has been successfully reset. The system has been cleared.");
    } catch (error) {
      console.error("Error resetting data:", error);
      alert("Failed to reset data. Please try again.");
    } finally {
      setResetLoading(false);
    }
  };

  // Helper function to check if all folders are expanded
  const areAllFoldersExpanded = () => {
    const { hierarchy } = getFolderHierarchy();
    const allFolderIds = Object.keys(hierarchy);
    return allFolderIds.every((folderId) => expandedFolders[folderId] === true);
  };

  // Helper function to expand all folders
  const expandAllFolders = () => {
    const { hierarchy } = getFolderHierarchy();
    const allFolderIds = Object.keys(hierarchy);
    const expandedState = {};
    allFolderIds.forEach((folderId) => {
      expandedState[folderId] = true;
    });
    setExpandedFolders(expandedState);
  };

  // Delete folder and move items to root or delete them
  const handleDeleteFolder = (folderId) => {
    if (!isMaster) return;

    const folder = folders[folderId];
    if (!folder || !folder.isDeletable) {
      alert("This folder cannot be deleted.");
      return;
    }

    setDeleteFolderModal({ open: true, folderId, moveToRoot: true });
  };

  const confirmDeleteFolder = async () => {
    const { folderId, moveToRoot } = deleteFolderModal;
    try {
      const updates = {};
      const folder = folders[folderId];

      if (!folder) return;

      // Get all subfolders recursively
      const getAllSubfolders = (parentId) => {
        const subfolders = [];
        Object.entries(folders).forEach(([id, data]) => {
          if (data.parent === parentId) {
            subfolders.push(id);
            subfolders.push(...getAllSubfolders(id));
          }
        });
        return subfolders;
      };

      const foldersToDelete = [folderId, ...getAllSubfolders(folderId)];

      // Update items in these folders
      const itemsToUpdate = inventory.filter((item) =>
        foldersToDelete.includes(item.folderId)
      );

      itemsToUpdate.forEach((item) => {
        if (moveToRoot) {
          // Find the root folder (Drone Rangers)
          const rootFolder = Object.values(folders).find(
            (f) => !f.parent && f.name === "Drone Rangers"
          );
          updates[`inventory/${item.id}/folderId`] = rootFolder
            ? rootFolder.id
            : null;
        } else {
          updates[`inventory/${item.id}`] = null;
        }
      });

      // Delete folders
      foldersToDelete.forEach((id) => {
        updates[`folders/${id}`] = null;
      });

      await update(ref(db), updates);

      await logActivity({
        user: getUserDisplay(users, user.uid),
        action: "deleted",
        type: "folder",
        name: folder.name,
        context: moveToRoot ? "moved items to root" : "deleted items",
        folder: folder.name,
        date: new Date().toISOString(),
      });

      // Refresh data
      const [invSnap, foldersSnap] = await Promise.all([
        get(ref(db, "inventory")),
        get(ref(db, "folders")),
      ]);

      const invData = invSnap.exists() ? invSnap.val() : {};
      const foldersData = foldersSnap.exists() ? foldersSnap.val() : {};

      setInventory(
        Object.entries(invData).map(([id, item]) => ({
          id,
          ...item,
          lastUpdatedByName:
            users[item.lastUpdatedBy]?.name ||
            users[item.lastUpdatedBy]?.email?.split("@")[0] ||
            "Unknown",
        }))
      );
      setFolders(foldersData);
      setEditingFolder(null);
      setNewFolderName("");
      setDeleteFolderModal({ open: false, folderId: "", moveToRoot: true });
    } catch (error) {
      alert("Failed to delete folder: " + error.message);
      setDeleteFolderModal({ open: false, folderId: "", moveToRoot: true });
    }
  };

  const showFolderModal = (folderId) => {
    const folderName = folders[folderId]?.name || "Unknown";
    setModalFolderPath(folderName);
    setFolderModalOpen(true);
  };

  const closeFolderModal = () => setFolderModalOpen(false);

  const openNewFolderModal = (parentId = null) => {
    // If no parent is specified, default to Drone Rangers
    let defaultParentId = parentId;
    if (!defaultParentId) {
      const droneRangersId = Object.entries(folders).find(
        ([id, folder]) => folder.name === "Drone Rangers" && !folder.parent
      )?.[0];
      defaultParentId = droneRangersId || "";
    }

    setNewFolderModal({
      open: true,
      parentId: defaultParentId,
      folderName: "",
    });
  };

  const closeNewFolderModal = () => {
    setNewFolderModal({
      open: false,
      parentId: null,
      folderName: "",
    });
  };

  const handleCreateFolder = async () => {
    const trimmedName = newFolderModal.folderName.trim();
    if (!trimmedName) {
      alert("Please enter a folder name.");
      return;
    }

    if (!newFolderModal.parentId) {
      alert("Please select a parent folder.");
      return;
    }

    try {
      await createNewFolder(trimmedName, newFolderModal.parentId);
      closeNewFolderModal();
    } catch (error) {
      console.error("Error creating folder:", error);
    }
  };

  const openRenameFolderModal = (folderId, currentName) => {
    setRenameFolderModal({
      open: true,
      folderId: folderId,
      folderName: currentName,
    });
  };

  const closeRenameFolderModal = () => {
    setRenameFolderModal({
      open: false,
      folderId: null,
      folderName: "",
    });
  };

  const handleRenameFolderModal = async () => {
    const trimmedName = renameFolderModal.folderName.trim();
    if (!trimmedName) {
      alert("Please enter a folder name.");
      return;
    }

    try {
      await handleRenameFolder(renameFolderModal.folderId, trimmedName);
      closeRenameFolderModal();
    } catch (error) {
      console.error("Error renaming folder:", error);
    }
  };

  const handleUpdateItem = async ({ id, newCount, newThreshold, newPrice }) => {
    try {
      const itemRef = dbRef(db, `inventory/${id}`);
      const itemSnap = await dbGet(itemRef);
      if (!itemSnap.exists()) return;
      const itemData = itemSnap.val();
      const now = new Date();
      const userDisplay = getUserDisplay(users, user.uid);
      const logMsg = `${userDisplay} updated item: count to ${newCount}, threshold to ${newThreshold}${
        newPrice !== undefined ? `, price to ${newPrice}` : ""
      } on ${formatDateTime(now)}`;
      const updatedLogs = Array.isArray(itemData.logs)
        ? [...itemData.logs, logMsg]
        : [logMsg];
      await dbSet(itemRef, {
        ...itemData,
        quantity: newCount,
        threshold: newThreshold,
        ...(newPrice !== undefined && { price: newPrice }),
        lastUpdatedOn: now.toISOString().slice(0, 10),
        lastUpdatedBy: user.uid,
        logs: updatedLogs,
      });
      await logActivity({
        user: userDisplay,
        action: "updated",
        type: "item",
        name: itemData.name,
        context: "count/threshold/price",
        folder: itemData.folderId
          ? folders[itemData.folderId]?.name || "Drone Rangers"
          : "Drone Rangers",
        date: now.toISOString(),
      });
      // Refresh inventory
      const invSnap = await get(ref(db, "inventory"));
      const invData = invSnap.exists() ? invSnap.val() : {};
      const invArr = Object.entries(invData).map(([id, item]) => ({
        id,
        ...item,
        lastUpdatedByName:
          users[item.lastUpdatedBy]?.name ||
          users[item.lastUpdatedBy]?.email?.split("@")[0] ||
          "Unknown",
      }));
      setInventory(invArr);
      setSelectedItem(null);
    } catch (error) {
      alert("Failed to update item: " + error.message);
    }
  };

  // Calculate total inventory value and stats
  const calculateInventoryStats = () => {
    const stats = inventory.reduce(
      (acc, item) => {
        const itemValue = (item.price || 0) * (item.quantity || 0);
        acc.totalValue += itemValue;

        if (item.price && item.price > 0) {
          acc.itemsWithPrice += 1;
          acc.valueWithPrice += itemValue;
        } else {
          acc.itemsWithoutPrice += 1;
        }

        return acc;
      },
      {
        totalValue: 0,
        itemsWithPrice: 0,
        itemsWithoutPrice: 0,
        valueWithPrice: 0,
      }
    );

    return stats;
  };

  const inventoryStats = calculateInventoryStats();

  // Get items without prices
  const getItemsWithoutPrice = () => {
    return inventory.filter((item) => !item.price || item.price <= 0);
  };

  const handleEditItem = async (updatedItem) => {
    try {
      const itemRef = dbRef(db, `inventory/${updatedItem.id}`);
      const itemSnap = await dbGet(itemRef);
      if (!itemSnap.exists()) return;
      const itemData = itemSnap.val();
      const now = new Date();
      const userDisplay = getUserDisplay(users, user.uid);
      const logMsg = `${userDisplay} edited item: ${itemData.name} -> ${
        updatedItem.name
      } on ${formatDateTime(now)}`;
      const updatedLogs = Array.isArray(itemData.logs)
        ? [...itemData.logs, logMsg]
        : [logMsg];

      await dbSet(itemRef, {
        ...itemData,
        name: updatedItem.name,
        quantity: updatedItem.quantity,
        threshold: updatedItem.threshold,
        price: updatedItem.price,
        image: updatedItem.image,
        lastUpdatedOn: now.toISOString().slice(0, 10),
        lastUpdatedBy: user.uid,
        logs: updatedLogs,
      });

      await logActivity({
        user: userDisplay,
        action: "edited",
        type: "item",
        name: updatedItem.name,
        context: "item details",
        folder: itemData.folderId
          ? folders[itemData.folderId]?.name || "Drone Rangers"
          : "Drone Rangers",
        date: now.toISOString(),
      });

      // Refresh inventory
      const invSnap = await get(ref(db, "inventory"));
      const invData = invSnap.exists() ? invSnap.val() : {};
      const invArr = Object.entries(invData).map(([id, item]) => ({
        id,
        ...item,
        lastUpdatedByName:
          users[item.lastUpdatedBy]?.name ||
          users[item.lastUpdatedBy]?.email?.split("@")[0] ||
          "Unknown",
      }));
      setInventory(invArr);
      setEditModalOpen(false);
      setItemToEdit(null);
    } catch (error) {
      alert("Failed to edit item: " + error.message);
    }
  };

  if (showInitialLoading) {
    return (
      <InitialLoadingScreen onComplete={() => setShowInitialLoading(false)} />
    );
  }

  if (usersLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!user || isMaster === null) {
    return <LoginForm onLoginSuccess={handleLoginSuccess} />;
  }

  // Sexy welcome page with top navbar
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex flex-col">
      {/* Header */}
      <header className="w-full bg-white/80 backdrop-blur-md shadow-lg border-b border-gray-200/60 relative z-30">
        <div className="flex items-center justify-between px-6 py-4">
          {/* Hamburger menu for sidebar */}
          <div className="flex items-center gap-2">
            <button
              className="p-2 rounded-lg bg-gray-200 text-gray-700 shadow hover:scale-110 active:scale-95 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-purple-400"
              onClick={() => setSidebarOpen((v) => !v)}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="w-7 h-7"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3.75 6.75h16.5M3.75 12h16.5M3.75 17.25h16.5"
                />
              </svg>
            </button>
            {/* Header Search Button/Input */}
            <div className="relative">
              {!headerSearchActive ? (
                <button
                  className="ml-2 px-3 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm w-12 flex items-center justify-center bg-white hover:bg-blue-50 transition-all"
                  onClick={() => setHeaderSearchActive(true)}
                  aria-label="Expand search"
                >
                  <svg
                    className="w-5 h-5 text-gray-500"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <path d="M21 21l-4.35-4.35" />
                  </svg>
                </button>
              ) : (
                <input
                  ref={headerSearchRef}
                  className="ml-2 px-3 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm w-56 transition-all"
                  placeholder="Search inventory..."
                  value={headerSearch}
                  onChange={(e) => {
                    setHeaderSearch(e.target.value);
                    setHeaderSearchActive(true);
                  }}
                  onBlur={() =>
                    setTimeout(() => setHeaderSearchActive(false), 150)
                  }
                  autoFocus
                />
              )}
              {headerSearchActive && headerSearch && (
                <ul className="absolute left-0 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-64 overflow-y-auto">
                  {headerSearchResults.length === 0 ? (
                    <li className="px-4 py-2 text-gray-400 text-sm">
                      No results
                    </li>
                  ) : (
                    headerSearchResults.map((item) => (
                      <li
                        key={item.id}
                        className="px-4 py-2 hover:bg-blue-50 cursor-pointer text-sm flex items-center gap-2"
                        onMouseDown={() => {
                          setSelectedItem(item);
                          setConsumeModalOpen(true);
                          setHeaderSearch("");
                          setHeaderSearchActive(false);
                        }}
                      >
                        <span className="font-semibold text-gray-900">
                          {item.name}
                        </span>
                        <span className="ml-2 text-xs text-gray-500">
                          (
                          {item.folderId
                            ? folders[item.folderId]?.name || "Unknown"
                            : "Drone Rangers"}
                          )
                        </span>
                      </li>
                    ))
                  )}
                </ul>
              )}
            </div>
          </div>
          {/* Centered Logo */}
          <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 flex items-center justify-center">
            <a
              href="https://www.dronerangers.in"
              target="_blank"
              rel="noopener noreferrer"
              className="cursor-pointer"
              title="Visit Drone Rangers"
            >
              <div className="w-[180px] md:w-[220px] lg:w-[260px] transition-all duration-300">
                <img
                  src="/dronerangers.png"
                  alt="Drone Rangers Logo"
                  className="w-full h-auto transition-transform duration-300 hover:scale-102"
                  style={{
                    objectFit: "contain",
                    filter: "drop-shadow(0 4px 6px rgba(0, 0, 0, 0.1))",
                  }}
                />
              </div>
            </a>
          </div>
          {/* User Info and Sign Out */}
          <div className="flex items-center gap-4">
            <div className="text-right flex flex-col items-end">
              <div className="text-sm text-gray-600">Welcome,</div>
              <div className="font-semibold text-gray-900">
                {userName || user.email?.split("@")[0]}
              </div>
              <span
                className={`mt-1 px-2 py-0.5 rounded-full text-xs font-bold ${
                  isMaster
                    ? "bg-blue-100 text-blue-700 border border-blue-300"
                    : "bg-gray-100 text-gray-600 border border-gray-300"
                }`}
              >
                {isMaster ? "Master" : "Slave"}
              </span>
            </div>
            <button
              onClick={handleSignOut}
              className="p-2 rounded-lg bg-gray-200 text-gray-700 shadow hover:scale-110 active:scale-95 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-purple-400"
              title="Sign Out"
            >
              <ArrowRightOnRectangleIcon className="w-6 h-6" />
            </button>
          </div>
        </div>
      </header>

      {/* Sidebar */}
      <Sidebar
        folders={folders}
        expandedFolders={expandedFolders}
        setExpandedFolders={setExpandedFolders}
        onSelectFolder={(folder) => {
          setSelectedView(folder);
          setDashboardView("dashboard");
        }}
        onSelectDashboard={() => {
          setSelectedView("dashboard");
          setDashboardView("dashboard");
        }}
        open={sidebarOpen}
        setOpen={setSidebarOpen}
        mainFolderName={mainFolderName}
        onRenameMainFolder={setMainFolderName}
        onSearch={() => setImportModalOpen(true)}
        onExport={handleExportExcelSidebar}
        onImport={() => setImportModalOpen(true)}
        onManageFolders={() => {
          setDashboardView("folders");
          setSelectedView("folders");
        }}
        isMaster={isMaster}
        onAccountControl={() => setShowAccountControl(true)}
        onReset={() => setResetModalOpen(true)}
      />

      {/* Main Content */}
      <main
        className={`flex-1 flex flex-col items-center justify-start p-6 md:p-10 transition-all duration-300 ${
          !isMobile && sidebarOpen ? "ml-72" : "ml-0"
        }`}
        style={{ minHeight: "100vh" }}
      >
        {selectedView === "dashboard" && dashboardView === "dashboard" ? (
          <>
            <h1 className="text-4xl font-extrabold mb-8 text-gray-900 tracking-tight">
              Inventory Summary
            </h1>
            <div className="w-full flex justify-center mb-10">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl">
                <button
                  className="flex flex-col items-center justify-center bg-gradient-to-br from-blue-500 to-blue-700 text-white rounded-2xl shadow-xl min-h-[140px] md:min-h-[180px] w-full hover:shadow-2xl hover:scale-105 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-400 cursor-pointer border-2 border-blue-200"
                  onClick={() => {
                    setDashboardView("all-items");
                    setSelectedView("all-items");
                  }}
                  tabIndex={0}
                >
                  <Squares2X2Icon className="w-10 h-10 mb-2 text-white drop-shadow-lg" />
                  <div className="text-4xl font-extrabold">
                    {inventory.length}
                  </div>
                  <div className="text-base font-semibold mt-1">Items</div>
                </button>
                <button
                  className="flex flex-col items-center justify-center bg-gradient-to-br from-yellow-400 to-yellow-600 text-white rounded-2xl shadow-xl min-h-[140px] md:min-h-[180px] w-full hover:shadow-2xl hover:scale-105 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-yellow-400 cursor-pointer border-2 border-yellow-200"
                  onClick={() => {
                    setDashboardView("folders");
                    setSelectedView("folders");
                  }}
                  tabIndex={0}
                >
                  <FolderIcon className="w-10 h-10 mb-2 text-white drop-shadow-lg" />
                  <div className="text-4xl font-extrabold">
                    {1 +
                      Object.values(folders).filter(
                        (f) => f && f.name && f.name !== "Drone Rangers"
                      ).length}
                  </div>
                  <div className="text-base font-semibold mt-1">Folders</div>
                </button>
                {isMaster && (
                  <div className="flex flex-col items-center justify-center bg-white rounded-xl shadow min-h-[140px] md:min-h-[180px] w-full relative group">
                    <CurrencyRupeeIcon className="w-8 h-8 text-orange-500 mb-2" />
                    <div className="text-3xl font-bold text-gray-900">
                      ₹{inventoryStats.totalValue.toLocaleString()}
                    </div>
                    <div className="text-sm text-gray-500 font-semibold mt-1">
                      Total Value
                    </div>
                    {inventoryStats.itemsWithoutPrice > 0 && (
                      <button
                        onClick={() => setItemsWithoutPriceModalOpen(true)}
                        className="text-xs text-orange-600 mt-1 hover:text-orange-700 hover:underline cursor-pointer transition-colors"
                      >
                        {inventoryStats.itemsWithoutPrice} items without price
                      </button>
                    )}

                    {/* Tooltip with detailed breakdown */}
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
                      <div className="text-center">
                        <div>
                          Items with price: {inventoryStats.itemsWithPrice}
                        </div>
                        <div>
                          Items without price: {inventoryStats.itemsWithoutPrice}
                        </div>
                        <div>
                          Value from priced items: ₹
                          {inventoryStats.valueWithPrice.toLocaleString()}
                        </div>
                      </div>
                      <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
                    </div>
                  </div>
                )}
              </div>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4 mt-8">
              Recent Activity
            </h2>
            <div className="bg-white rounded-xl shadow p-6 w-full max-w-5xl">
              {logsLoading ? (
                <div className="flex justify-center items-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mr-3"></div>
                  <span className="text-gray-500">Loading activity...</span>
                </div>
              ) : (
                <ul className="divide-y divide-gray-200">
                  {activityLogs.length === 0 ? (
                    <li className="py-4 text-center text-gray-400">
                      No recent activity
                    </li>
                  ) : (
                    activityLogs.slice(0, 20).map((a, idx) => (
                      <li key={idx} className="py-4 flex items-center gap-4">
                        <UserIcon className="w-6 h-6 text-blue-400 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          {(() => {
                            const parts = [];
                            if (a.user)
                              parts.push(
                                <span
                                  key="user"
                                  className="font-bold text-gray-900"
                                >
                                  {a.user}
                                </span>
                              );
                            if (a.action)
                              parts.push(
                                <span key="action" className="text-gray-500">
                                  {a.action}
                                </span>
                              );
                            if (a.type)
                              parts.push(
                                <span
                                  key="type"
                                  className="font-semibold text-blue-700"
                                >
                                  {a.type}
                                </span>
                              );
                            if (a.name)
                              parts.push(
                                <span key="name" className="text-gray-500">
                                  {a.name}
                                </span>
                              );
                            if (a.context)
                              parts.push(
                                <span key="context" className="text-gray-400">
                                  {a.context}
                                </span>
                              );
                            if (a.folder)
                              parts.push(
                                <span
                                  key="folder"
                                  className="font-semibold text-purple-700"
                                >
                                  {a.folder}
                                </span>
                              );

                            return (
                              <>
                                {parts.map((part, index) => (
                                  <React.Fragment key={index}>
                                    {part}
                                    {index < parts.length - 1 && (
                                      <span className="mx-1">&nbsp;</span>
                                    )}
                                  </React.Fragment>
                                ))}
                                <span className="ml-2 text-xs text-gray-400">
                                  {formatDateTime(a.date)}
                                </span>
                              </>
                            );
                          })()}
                        </div>
                        {a.action === "deleted" ? (
                          <TrashIcon className="w-5 h-5 text-red-400" />
                        ) : (
                          <PlusIcon className="w-5 h-5 text-green-400" />
                        )}
                      </li>
                    ))
                  )}
                </ul>
              )}
            </div>
          </>
        ) : null}

        {/* All Items View */}
        {selectedView === "all-items" && dashboardView === "all-items" && (
          <div className="w-full max-w-5xl">
            <button
              className="mb-6 px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg text-gray-800 font-semibold shadow"
              onClick={() => {
                setDashboardView("dashboard");
                setSelectedView("dashboard");
              }}
            >
              ← Back to Dashboard
            </button>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-3xl font-bold text-gray-900">
                All Inventory Items
              </h2>
              {(
                // Allow both master and slave to add items
                true
              ) && (
                <button
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-lg transition-all duration-200 hover:shadow-xl"
                  onClick={() => setShowAddModal(true)}
                  title="Add New Inventory Item"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                    />
                  </svg>
                  Add Item
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {inventory.length === 0 ? (
                <div className="col-span-full text-center text-gray-400">
                  No items in inventory.
                </div>
              ) : (
                inventory.map((item) => (
                  <InventoryCard
                    key={item.id}
                    image={item.image}
                    name={item.name}
                    quantity={item.quantity}
                    lastUpdatedOn={item.lastUpdatedOn}
                    lastUpdatedBy={item.lastUpdatedBy}
                    lastUpdatedByName={item.lastUpdatedByName}
                    threshold={item.threshold}
                    price={item.price}
                    users={users}
                    onClick={() => {
                      setSelectedItem(item);
                      setConsumeModalOpen(true);
                    }}
                    onMoveFolder={(targetFolderId, targetFolderName) =>
                      handleDirectMoveFolder(
                        item,
                        targetFolderId,
                        targetFolderName
                      )
                    }
                    onEdit={() => {
                      setItemToEdit(item);
                      setEditModalOpen(true);
                    }}
                    onDelete={() => handleRemoveItem(item.id)}
                    folders={folders}
                    currentFolderId={item.folderId}
                    isMaster={isMaster}
                  />
                ))
              )}
            </div>
          </div>
        )}

        {/* Folders View */}
        {selectedView === "folders" && dashboardView === "folders" && (
          <div className="w-full max-w-4xl">
            <div className="flex items-center justify-between mb-6">
              <button
                className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg text-gray-800 font-semibold shadow"
                onClick={() => {
                  setDashboardView("dashboard");
                  setSelectedView("dashboard");
                }}
              >
                ← Back to Dashboard
              </button>
              <div className="flex items-center gap-2">
                <button
                  className="px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-700 font-semibold border border-gray-200"
                  onClick={() =>
                    areAllFoldersExpanded()
                      ? setExpandedFolders({})
                      : expandAllFolders()
                  }
                  title={
                    areAllFoldersExpanded()
                      ? "Collapse All Folders"
                      : "Expand All Folders"
                  }
                >
                  {areAllFoldersExpanded() ? "Collapse All" : "Expand All"}
                </button>
                {isMaster && (
                  <button
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-lg transition-all duration-200 hover:shadow-xl"
                    onClick={() => openNewFolderModal()}
                    title="Create New Folder"
                  >
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                      />
                    </svg>
                    Add Folder
                  </button>
                )}
              </div>
            </div>
            <h2 className="text-3xl font-bold mb-6 text-gray-900">Folders</h2>
            <div className="bg-white/90 rounded-2xl shadow-xl p-8 border border-blue-100">
              {(() => {
                const { hierarchy, rootFolders } = getFolderHierarchy();
                return rootFolders.length === 0 ? (
                  <div className="text-gray-600 text-center font-semibold py-8">
                    <svg
                      className="w-16 h-16 mx-auto text-gray-300 mb-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1}
                        d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
                      />
                    </svg>
                    No folders found.
                    {isMaster && (
                      <div className="mt-4">
                        <button
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                          onClick={() => openNewFolderModal()}
                        >
                          Create Your First Folder
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  rootFolders.map((folder) => (
                    <FolderTree
                      key={folder.id}
                      folder={folder}
                      hierarchy={hierarchy}
                      onAdd={(parentId) => openNewFolderModal(parentId)}
                      onRename={isMaster ? openRenameFolderModal : () => {}}
                      onDelete={isMaster ? handleDeleteFolder : () => {}}
                      editing={editingFolder}
                      setEditing={setEditingFolder}
                      newName={newFolderName}
                      setNewName={setNewFolderName}
                      isMaster={isMaster}
                      selectedFolder={selectedFolder}
                      onSelectFolder={setSelectedFolder}
                      showFolderModal={showFolderModal}
                      expandedFolders={expandedFolders}
                      setExpandedFolders={setExpandedFolders}
                    />
                  ))
                );
              })()}
            </div>

            {/* Folder Modal */}
            {folderModalOpen && (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 animate-fade-in"
                style={{ backdropFilter: "blur(2px)" }}
              >
                <div className="bg-white rounded-xl p-6 shadow-2xl w-full max-w-md mx-auto">
                  <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                    <FolderIcon className="w-6 h-6 text-yellow-500" />
                    Items in{" "}
                    <span className="text-blue-700">{modalFolderPath}</span>
                  </h3>
                  <div className="mb-2 text-gray-700">
                    Item Count:{" "}
                    <span className="font-semibold">
                      {(() => {
                        const hierarchy = getFolderHierarchy();
                        const folderId = Object.entries(folders).find(
                          ([id, folder]) => folder.name === modalFolderPath
                        )?.[0];
                        return folderId
                          ? hierarchy.hierarchy[folderId]?.items.length || 0
                          : 0;
                      })()}
                    </span>
                  </div>
                  <ul className="mb-4 max-h-48 overflow-y-auto divide-y divide-gray-200 rounded-lg bg-gray-50">
                    {(() => {
                      const hierarchy = getFolderHierarchy();
                      const folderId = Object.entries(folders).find(
                        ([id, folder]) => folder.name === modalFolderPath
                      )?.[0];
                      return folderId
                        ? hierarchy.hierarchy[folderId]?.items || []
                        : [];
                    })().map((item) => (
                      <li
                        key={item.id}
                        className="py-2 px-3 flex items-center justify-between hover:bg-blue-50 cursor-pointer transition rounded"
                        onClick={() => {
                          if (item && item.id && item.name) {
                            setSelectedItem(item);
                            setConsumeModalOpen(true);
                          }
                        }}
                      >
                        <span className="font-medium text-gray-900">
                          {item.name}
                        </span>
                        <span className="text-xs text-gray-500">
                          Qty: {item.quantity}
                        </span>
                        <button
                          className="ml-2 px-2 py-1 text-xs bg-gray-200 rounded hover:bg-blue-200"
                          onClick={(e) => {
                            e.stopPropagation();
                            setItemToMove(item);
                            setMoveFolderModalOpen(true);
                          }}
                        >
                          Move to another folder
                        </button>
                      </li>
                    ))}
                    {(
                      getFolderHierarchy().hierarchy[modalFolderPath]?.items ||
                      []
                    ).length === 0 && (
                      <li className="py-2 px-3 text-gray-600 text-center font-semibold">
                        No items in this folder.
                      </li>
                    )}
                  </ul>
                  <button
                    className="mt-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 w-full"
                    onClick={closeFolderModal}
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
            <FolderManagementModal
              isOpen={isFolderManagementOpen}
              onClose={() => setIsFolderManagementOpen(false)}
              folders={folders}
              inventory={inventory}
              setInventory={setInventory}
              isMaster={isMaster}
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <Footer />

      {/* Modals */}
      {showAddModal && (
        <AddInventoryModal
          open={showAddModal}
          onClose={() => setShowAddModal(false)}
          onAdd={handleAddInventory}
          isMaster={isMaster}
          inventory={inventory}
        />
      )}

      {consumeModalOpen &&
        selectedItem &&
        selectedItem.id &&
        selectedItem.name && (
          <ConsumeInventoryModal
            open={consumeModalOpen}
            onClose={() => setConsumeModalOpen(false)}
            onConsume={handleConsume}
            onRemove={safeHandleRemoveItem}
            item={selectedItem}
            isMaster={isMaster}
            users={users}
            onUpdate={handleUpdateItem}
          />
        )}

      {barcodeModalOpen && barcodeModalItem && (
        <BarcodeModal item={barcodeModalItem} onClose={handleCloseBarcode} />
      )}

      {editModalOpen && itemToEdit && (
        <EditInventoryModal
          open={editModalOpen}
          onClose={() => {
            setEditModalOpen(false);
            setItemToEdit(null);
          }}
          onSave={handleEditItem}
          item={itemToEdit}
          isMaster={isMaster}
        />
      )}

      {/* Items Without Price Modal */}
      {itemsWithoutPriceModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 transition-opacity duration-300 animate-fade-in p-4"
          style={{ backdropFilter: "blur(2px)" }}
        >
          <div className="relative w-full max-w-2xl bg-white dark:dark-card rounded-xl p-6 shadow-2xl dark:dark-shadow border border-gray-200 dark:dark-border transform transition-transform duration-300 scale-100 animate-modal-in">
            <button
              onClick={() => setItemsWithoutPriceModalOpen(false)}
              className="absolute -top-2 -right-2 w-8 h-8 flex items-center justify-center rounded-full bg-white border-2 border-gray-300 text-xl font-bold text-gray-700 hover:bg-red-500 hover:text-white hover:border-red-500 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-red-400 z-20 shadow-lg"
              aria-label="Close"
            >
              &times;
            </button>

            <div className="mb-6">
              <h2 className="text-xl font-bold tracking-tight text-gray-900 dark:dark-text">
                Items Without Price
              </h2>
              <p className="text-sm text-gray-600 dark:dark-text mt-1">
                Click on any item to add a price
              </p>
            </div>

            <div className="max-h-96 overflow-y-auto">
              {getItemsWithoutPrice().length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  All items have prices set!
                </div>
              ) : (
                <div className="grid gap-3">
                  {getItemsWithoutPrice().map((item) => (
                    <div
                      key={item.id}
                      onClick={() => {
                        setItemToEdit(item);
                        setItemsWithoutPriceModalOpen(false);
                        setEditModalOpen(true);
                      }}
                      className="flex items-center gap-4 p-4 bg-gray-50 hover:bg-blue-50 rounded-lg cursor-pointer transition-colors border border-gray-200 hover:border-blue-300"
                    >
                      <img
                        src={item.image || "/skrew.png"}
                        alt={item.name}
                        className="w-12 h-12 object-cover rounded-lg border border-gray-200"
                      />
                      <div className="flex-1">
                        <div className="font-semibold text-gray-900">
                          {item.name}
                        </div>
                        <div className="text-sm text-gray-600">
                          Quantity: {item.quantity} | Threshold:{" "}
                          {item.threshold}
                        </div>
                      </div>
                      <div className="text-sm text-orange-600 font-medium">
                        No price set
                      </div>
                      <svg
                        className="w-5 h-5 text-gray-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setItemsWithoutPriceModalOpen(false)}
                className="px-4 py-2 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 transition-colors duration-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {showTrendsModal && (
        <UsageTrendsModal
          open={showTrendsModal}
          onClose={() => setShowTrendsModal(false)}
          inventory={inventory}
        />
      )}

      {showAccountControl && (
        <AccountControlModal
          open={showAccountControl}
          onClose={() => setShowAccountControl(false)}
          currentUser={{ isMaster }}
        />
      )}

      {/* Barcode Scanner Modal */}
      {scannerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 animate-fade-in"
          style={{ backdropFilter: "blur(2px)" }}
        >
          <div className="relative w-full max-w-md mx-auto bg-white rounded-2xl p-6 shadow-2xl border border-gray-200 flex flex-col items-center">
            <button
              onClick={() => {
                setScannerOpen(false);
                setScannerError("");
              }}
              className="absolute top-3 right-3 w-10 h-10 flex items-center justify-center rounded-full border-2 border-gray-300 bg-white shadow-lg text-2xl font-bold text-gray-700 hover:bg-red-500 hover:text-white hover:border-red-500 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-red-400 z-20"
              aria-label="Close Scanner"
            >
              &times;
            </button>
            <h2 className="text-2xl font-bold mb-4 text-gray-900">
              Scan Barcode
            </h2>
            <div className="w-full flex flex-col items-center">
              <div className="mb-2 text-gray-700 text-center text-sm">
                Please allow camera access to scan barcodes.
                <br />
                If prompted, click "Allow" above.
              </div>
              <div className="rounded-lg overflow-hidden border border-gray-300 bg-black">
                <QRScannerErrorBoundary>
                  <BarcodeScanner
                    onScan={handleScan}
                    onError={handleScanError}
                    onClose={() => setScannerOpen(false)}
                  />
                </QRScannerErrorBoundary>
              </div>
              <div className="mt-4 text-gray-700 text-center text-sm">
                Point your camera at a SKrew barcode to open the item.
              </div>
              {scannerError && (
                <div className="mt-3 bg-red-100 text-red-700 rounded-lg px-3 py-2 text-center font-semibold text-sm shadow-sm animate-fade-in">
                  {scannerError}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {moveFolderModalOpen && itemToMove && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 animate-fade-in"
          style={{ backdropFilter: "blur(2px)" }}
        >
          <div className="bg-white rounded-xl p-6 shadow-2xl w-full max-w-sm mx-auto">
            <h3 className="text-lg font-bold mb-4">
              Move "{itemToMove.name}" to Folder
            </h3>
            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-2">
                Select a folder from the sidebar to move this item to:
              </p>
              <div className="border rounded-lg p-3 bg-gray-50">
                <p className="text-sm">
                  {selectedFolder ? (
                    <span className="font-semibold text-blue-700">
                      {folders[selectedFolder]?.name || "Unknown"}
                    </span>
                  ) : (
                    <span className="text-gray-500">No folder selected</span>
                  )}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 rounded-lg"
                onClick={() => setMoveFolderModalOpen(false)}
              >
                Cancel
              </button>
              <button
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg"
                onClick={handleMoveFolderConfirm}
              >
                Move
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Import Modal */}
      {importModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md">
            <h2 className="text-lg font-bold mb-4">
              Import Inventory from Excel
            </h2>
            <input
              type="file"
              accept=".xlsx,.xls"
              className="mb-4"
              onChange={(e) => {
                if (e.target.files?.[0]) handleImportExcel(e.target.files[0]);
              }}
              disabled={importing}
            />
            {importing && (
              <div className="text-blue-600 mb-2">Importing...</div>
            )}
            {importError && (
              <div className="text-red-600 mb-2">{importError}</div>
            )}
            {importSuccess && (
              <div className="text-green-600 mb-2">{importSuccess}</div>
            )}
            <div className="flex gap-2 justify-end mt-4">
              <button
                className="px-4 py-2 bg-gray-200 rounded"
                onClick={() => setImportModalOpen(false)}
                disabled={importing}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Folder Modal */}
      {deleteFolderModal.open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 animate-fade-in"
          style={{ backdropFilter: "blur(2px)" }}
        >
          <div className="bg-white rounded-xl p-6 shadow-2xl w-full max-w-md mx-auto">
            <h3 className="text-lg font-bold mb-4">Delete Folder</h3>
            <p className="mb-4 text-gray-700">
              Are you sure you want to delete the folder{" "}
              <span className="font-semibold text-blue-700">
                {deleteFolderModal.folderId}
              </span>
              ?
            </p>
            <label className="flex items-center gap-2 mb-4">
              <input
                type="checkbox"
                checked={deleteFolderModal.moveToRoot}
                onChange={(e) =>
                  setDeleteFolderModal((modal) => ({
                    ...modal,
                    moveToRoot: e.target.checked,
                  }))
                }
              />
              <span className="text-sm text-gray-700">
                Move all items to root folder (otherwise items will be deleted)
              </span>
            </label>
            <div className="flex gap-2 justify-end">
              <button
                className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
                onClick={() =>
                  setDeleteFolderModal({
                    open: false,
                    folderId: "",
                    moveToRoot: true,
                  })
                }
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                onClick={confirmDeleteFolder}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Folder Modal */}
      {newFolderModal.open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 animate-fade-in"
          style={{ backdropFilter: "blur(2px)" }}
        >
          <div className="bg-white rounded-xl p-6 shadow-2xl w-full max-w-md mx-auto">
            <h3 className="text-lg font-bold mb-4">Create New Folder</h3>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Parent Folder
              </label>
              <select
                className="w-full border rounded-lg px-3 py-2"
                value={newFolderModal.parentId || ""}
                onChange={(e) =>
                  setNewFolderModal((modal) => ({
                    ...modal,
                    parentId: e.target.value,
                  }))
                }
              >
                {Object.entries(folders).map(([id, folder]) => (
                  <option key={id} value={id}>
                    {folder.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Folder Name
              </label>
              <input
                type="text"
                className="w-full border rounded-lg px-3 py-2"
                placeholder="Enter folder name..."
                value={newFolderModal.folderName}
                onChange={(e) =>
                  setNewFolderModal((modal) => ({
                    ...modal,
                    folderName: e.target.value,
                  }))
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleCreateFolder();
                  } else if (e.key === "Escape") {
                    closeNewFolderModal();
                  }
                }}
                autoFocus
              />
            </div>
            <div className="flex gap-2 justify-end">
              <button
                className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
                onClick={closeNewFolderModal}
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                onClick={handleCreateFolder}
              >
                Create Folder
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rename Folder Modal */}
      {renameFolderModal.open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 animate-fade-in"
          style={{ backdropFilter: "blur(2px)" }}
        >
          <div className="bg-white rounded-xl p-6 shadow-2xl w-full max-w-md mx-auto">
            <h3 className="text-lg font-bold mb-4">Rename Folder</h3>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Folder Name
              </label>
              <input
                type="text"
                className="w-full border rounded-lg px-3 py-2"
                placeholder="Enter new folder name..."
                value={renameFolderModal.folderName}
                onChange={(e) =>
                  setRenameFolderModal((modal) => ({
                    ...modal,
                    folderName: e.target.value,
                  }))
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleRenameFolderModal();
                  } else if (e.key === "Escape") {
                    closeRenameFolderModal();
                  }
                }}
                autoFocus
              />
            </div>

            <div className="flex gap-2 justify-end">
              <button
                className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
                onClick={closeRenameFolderModal}
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                onClick={handleRenameFolderModal}
              >
                Rename
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Confirmation Modal */}
      <ResetConfirmationModal
        open={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        onConfirm={handleResetAllData}
        loading={resetLoading}
      />
    </div>
  );
}

// Class-based error boundary for QRScanner
class QRScannerErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    // You can log errorInfo here if needed
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="text-red-600 font-bold">
          Camera failed to load: {String(this.state.error)}
        </div>
      );
    }
    return this.props.children;
  }
}
