import React, { useState, useEffect, useContext } from "react";
import { Button, TextField, IconButton, Box, Typography } from "@mui/material";
import {
  Delete as DeleteIcon,
  Edit as EditIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { LanguageContext } from "../../LanguageContext";
import Translation from "../../language.json";

const TreatmentOptionsSegment = ({
  title,
  items = [], // Provide default value for items
  fetchItems,
  addItem,
  saveItem,
  deleteItem,
  navigateOnAdd = false, // New prop to determine if Add button should navigate
  navigateTo = "", // New prop for navigation path
}) => {
  const navigate = useNavigate();
  const { language } = useContext(LanguageContext);
  const [localItems, setLocalItems] = useState([]);
  const [content, setContent] = useState({
    name: "",
    nameEn: "",
    nameAz: "",
    nameRu: ""
  });
  const [editingItemId, setEditingItemId] = useState(null);

  useEffect(() => {
    fetchItems();
  }, []);

  useEffect(() => {
    setLocalItems(items);
  }, [items]);

  const handleEdit = (id) => {
    const itemToEdit = localItems.find((item) => item.id === id);
    if (itemToEdit) {
      setContent({
        name: itemToEdit.name || "",
        nameEn: itemToEdit.nameEn || itemToEdit.name || "",
        nameAz: itemToEdit.nameAz || itemToEdit.name || "",
        nameRu: itemToEdit.nameRu || itemToEdit.name || ""
      });
      setEditingItemId(id);
    }
  };

  const handleSave = async () => {
    if (editingItemId !== null) {
      try {
        // Validate that at least one language field is filled
        if (!content.nameEn && !content.nameAz && !content.nameRu) {
          alert("Please fill in at least one language field before saving.");
          return;
        }
        
        // Use the current language's name as the primary name, or fallback to English
        const primaryName = content[`name${language.charAt(0).toUpperCase() + language.slice(1)}`] || content.nameEn || content.name;
        
        await saveItem(editingItemId, {
          name: primaryName,
          nameEn: content.nameEn,
          nameAz: content.nameAz,
          nameRu: content.nameRu
        });
        
        // Refresh the items list to get the updated data
        await fetchItems();
        
        setEditingItemId(null);
        setContent({ name: "", nameEn: "", nameAz: "", nameRu: "" });
      } catch (error) {
        console.error("Error saving item:", error);
        // Still refresh the items list in case the save was successful
        fetchItems();
      }
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteItem(id);
      await fetchItems();
      if (id === editingItemId) {
        setEditingItemId(null);
        setContent({ name: "", nameEn: "", nameAz: "", nameRu: "" });
      }
    } catch (error) {
      console.error("Error deleting item:", error);
      // Still refresh the items list in case the delete was successful
      fetchItems();
    }
  };

  const handleAdd = async () => {
    // If navigateOnAdd is true, navigate to the specified path
    if (navigateOnAdd && navigateTo) {
      navigate(navigateTo);
      return;
    }

    // Otherwise, add item inline as before
    try {
      console.log("Adding new item...");
      // Create a new item with empty multilingual names
      const result = await addItem();
      console.log("Add item result:", result);

      if (result && result.id) {
        // If the result has an id, use it directly
        console.log("Setting editing mode for new item:", result.id);
        setEditingItemId(result.id);
        setContent({ name: "", nameEn: "", nameAz: "", nameRu: "" });
        // Refresh the items list to get the latest data
        await fetchItems();
      } else if (result && result.payload && result.payload.id) {
        // Handle Redux Toolkit async thunk response format
        console.log("Setting editing mode for new item (payload):", result.payload.id);
        setEditingItemId(result.payload.id);
        setContent({ name: "", nameEn: "", nameAz: "", nameRu: "" });
        await fetchItems();
      } else {
        console.log("No ID returned, fetching all items...");
        // If addItem doesn't return the new item, fetch items to get the latest data
        await fetchItems();
        // Wait for state to update, then find the newest item
        setTimeout(() => {
          console.log("Looking for new item in:", localItems);
          // Find the last item added (newest item should be at the end)
          if (localItems.length > 0) {
            const newItem = localItems[localItems.length - 1];
            console.log("Found new item:", newItem);
            setEditingItemId(newItem.id);
            setContent({
              name: newItem.name || "",
              nameEn: newItem.nameEn || "",
              nameAz: newItem.nameAz || "",
              nameRu: newItem.nameRu || ""
            });
          }
        }, 300);
      }
    } catch (error) {
      console.error("Error adding item:", error);
      // Still try to refresh the items list in case the item was created
      await fetchItems();
    }
  };

  const isAnyItemEditing = localItems.some((item) => item.id === editingItemId);

  const handleKeyDown = (event) => {
    if (event.key === "Enter") {
      handleSave();
    }
  };

  const getDisplayName = (item) => {
    // Return the name in the current language, with fallbacks
    return item[`name${language.charAt(0).toUpperCase() + language.slice(1)}`] || 
           item.nameEn || 
           item.name || 
           "Unnamed";
  };

  return (
    <Box display="flex" flexDirection="column" alignItems="center" p={2}>
      <h2>{title}</h2>
      {localItems.map((item) => (
        <Box key={item.id} display="flex" flexDirection="column" alignItems="center" mb={2} width="100%">
          {item.id === editingItemId ? (
            // Editing mode - show multilingual inputs
            <Box display="flex" flexDirection="column" width="100%" gap={1}>
              <TextField
                label="Name (English)"
                variant="outlined"
                value={content.nameEn}
                onChange={(e) => setContent({...content, nameEn: e.target.value})}
                size="small"
                fullWidth
              />
              <TextField
                label="Ad (Azərbaycan)"
                variant="outlined"
                value={content.nameAz}
                onChange={(e) => setContent({...content, nameAz: e.target.value})}
                size="small"
                fullWidth
              />
              <TextField
                label="Название (Русский)"
                variant="outlined"
                value={content.nameRu}
                onChange={(e) => setContent({...content, nameRu: e.target.value})}
                size="small"
                fullWidth
              />
              <Box display="flex" gap={1} mt={1}>
                <IconButton onClick={handleSave} color="primary" title="Save">
                  <SaveIcon />
                </IconButton>
                <IconButton onClick={() => {
                  setEditingItemId(null);
                  setContent({ name: "", nameEn: "", nameAz: "", nameRu: "" });
                }} color="warning" title="Cancel">
                  <CancelIcon />
                </IconButton>
              </Box>
            </Box>
          ) : (
            // Display mode - show current language name
            <Box display="flex" alignItems="center" width="100%" gap={1}>
              <Typography variant="body1" sx={{ flex: 1, textAlign: 'center' }}>
                {getDisplayName(item)}
              </Typography>
              <IconButton onClick={() => handleEdit(item.id)} color="primary" disabled={isAnyItemEditing} title="Edit">
                <EditIcon />
              </IconButton>
              <IconButton onClick={() => handleDelete(item.id)} color="error" disabled={isAnyItemEditing} title="Delete">
                <DeleteIcon />
              </IconButton>
            </Box>
          )}
        </Box>
      ))}
      <Button
        variant="contained"
        color="primary"
        onClick={handleAdd}
        className="app-theme-color"
        disabled={isAnyItemEditing}
      >
        Add
      </Button>
    </Box>
  );
};

export default TreatmentOptionsSegment;
