import React, { useState, useCallback, useRef, useEffect } from "react";
import { useDrop } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { DndProvider, useDrag } from "react-dnd";

const ItemTypes = {
  TEXT: "text",
  IMAGE: "image",
  LINK: "link",
};

const DraggableItem = ({ id, type, content, onDelete, onUpdate }) => {
  const [{ isDragging }, drag] = useDrag(() => ({
    type,
    item: { id },
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging(),
    }),
  }));

  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(content);
  const inputRef = useRef(null);

  const handleEdit = () => {
    if (type !== ItemTypes.IMAGE) {
      setIsEditing(true);
      setEditContent(content);
    }
  };

  const handleSave = () => {
    onUpdate(id, editContent);
    setIsEditing(false);
  };

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isEditing]);

  const renderContent = () => {
    switch (type) {
      case ItemTypes.TEXT:
        return isEditing ? (
          <textarea
            ref={inputRef}
            className="w-full bg-black text-white border border-white/20 rounded p-2"
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            onBlur={handleSave}
            onKeyDown={(e) => e.key === "Enter" && handleSave()}
          />
        ) : (
          <div className="whitespace-pre-wrap">{content}</div>
        );
      case ItemTypes.IMAGE:
        return (
          <img
            src={content}
            alt="Pasted"
            className="max-w-full max-h-48 object-contain"
          />
        );
      case ItemTypes.LINK:
        return isEditing ? (
          <input
            ref={inputRef}
            type="text"
            className="w-full bg-black text-white border border-white/20 rounded p-2"
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            onBlur={handleSave}
            onKeyDown={(e) => e.key === "Enter" && handleSave()}
          />
        ) : (
          <a
            href={content.startsWith("http") ? content : `https://${content}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-400 hover:underline break-all"
          >
            {content}
          </a>
        );
      default:
        return null;
    }
  };

  return (
    <div
      ref={drag}
      className={`relative p-4 rounded-lg mb-3 cursor-move ${isDragging ? "opacity-50" : "opacity-100"
        } ${type === ItemTypes.IMAGE
          ? "bg-transparent"
          : "bg-white/[0.05] hover:bg-white/[0.08]"
        } border border-white/10`}
      onClick={handleEdit}
    >
      {renderContent()}
      <button
        className="absolute top-1 right-1 text-white/50 hover:text-white/80 text-sm"
        onClick={(e) => {
          e.stopPropagation();
          onDelete(id);
        }}
      >
        ×
      </button>
    </div>
  );
};

const DropArea = ({ items, moveItem, addItem }) => {
  const [, drop] = useDrop(() => ({
    accept: [ItemTypes.TEXT, ItemTypes.IMAGE, ItemTypes.LINK],
    drop: (item, monitor) => {
      if (!monitor.didDrop()) {
        moveItem(item.id);
      }
    },
  }));

  const handlePaste = useCallback(
    (e) => {
      e.preventDefault();
      const clipboardData = e.clipboardData || window.clipboardData;

      // Check for image
      if (clipboardData.files.length > 0) {
        const file = clipboardData.files[0];
        if (file.type.startsWith("image/")) {
          const reader = new FileReader();
          reader.onload = (event) => {
            addItem(ItemTypes.IMAGE, event.target.result);
          };
          reader.readAsDataURL(file);
          return;
        }
      }

      // Check for text
      const pastedText = clipboardData.getData("text");
      if (pastedText) {
        if (pastedText.match(/^https?:\/\/.+/)) {
          addItem(ItemTypes.LINK, pastedText);
        } else {
          addItem(ItemTypes.TEXT, pastedText);
        }
      }
    },
    [addItem]
  );

  return (
    <div
      ref={drop}
      className={`min-h-96 rounded-2xl p-4 ${items.length === 0
        ? "border border-dashed border-white/10 flex items-center justify-center bg-white/[0.03]"
        : "bg-black"
        } shadow-[0_10px_40px_-20px_rgba(255,255,255,0.15)]`}
      onPaste={handlePaste}
      tabIndex="0"
    >
      {items.length === 0 ? (
        <div className="text-center">

          <h3 className="text-2xl font-semibold text-white mb-2">
            Interactive Workspace
          </h3>
          <p className="text-white/70 text-lg mb-2">
            Drag items here or paste from clipboard
          </p>
          <p className="text-white/50 text-sm">
            Try copying text, links, or images and paste here
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => (
            <DraggableItem
              key={item.id}
              id={item.id}
              type={item.type}
              content={item.content}
              onDelete={(id) =>
                addItem(null, null, items.filter((item) => item.id !== id))
              }
              onUpdate={(id, newContent) =>
                addItem(
                  null,
                  null,
                  items.map((item) =>
                    item.id === id ? { ...item, content: newContent } : item
                  )
                )
              }
            />
          ))}
        </div>
      )}
    </div>
  );
};

const AddItemPanel = ({ addItem }) => {
  const [inputValue, setInputValue] = useState("");
  const [selectedType, setSelectedType] = useState(ItemTypes.TEXT);

  const handleAdd = () => {
    if (inputValue.trim() || selectedType === ItemTypes.IMAGE) {
      addItem(selectedType, inputValue);
      setInputValue("");
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (event) => {
        addItem(ItemTypes.IMAGE, event.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex flex-col md:flex-row gap-4 mb-6 p-4 bg-white/[0.03] rounded-lg border border-white/10">
      <select
        className="bg-black text-white border border-white/20 rounded px-3 py-2"
        value={selectedType}
        onChange={(e) => setSelectedType(e.target.value)}
      >
        <option value={ItemTypes.TEXT}>Text</option>
        <option value={ItemTypes.LINK}>Link</option>
        <option value={ItemTypes.IMAGE}>Image</option>
      </select>

      {selectedType !== ItemTypes.IMAGE ? (
        <input
          type={selectedType === ItemTypes.LINK ? "url" : "text"}
          className="flex-grow bg-black text-white border border-white/20 rounded px-3 py-2"
          placeholder={
            selectedType === ItemTypes.LINK
              ? "Enter URL..."
              : "Enter text..."
          }
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
        />
      ) : (
        <label className="flex-grow cursor-pointer bg-black text-white border border-white/20 rounded px-3 py-2 text-center hover:bg-white/[0.08]">
          Upload Image
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleImageUpload}
          />
        </label>
      )}

      <button
        className="bg-white text-black px-4 py-2 rounded font-medium hover:bg-white/90 disabled:opacity-50 disabled:cursor-not-allowed"
        onClick={handleAdd}
        disabled={selectedType !== ItemTypes.IMAGE && !inputValue.trim()}
      >
        Add
      </button>
    </div>
  );
};

const ClipboardPage = () => {
  const [items, setItems] = useState(() => {
    // Load from localStorage if available
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("clipboard-items");
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });

  const addItem = (type, content, customItems) => {
    const newItems = customItems || [
      ...items,
      {
        id: Date.now().toString(),
        type,
        content,
      },
    ];
    setItems(newItems);
    localStorage.setItem("clipboard-items", JSON.stringify(newItems));
  };

  const moveItem = (id) => {
    // This would be more complex if we wanted to track positions
    // For now, we just keep the items in the state
  };

  return (
    <div className="min-h-screen bg-black p-8 text-white font-body">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-semibold mb-3 bg-gradient-to-r from-white to-white/70 bg-clip-text text-transparent">
            Clipboard Workspace
          </h1>
          <p className="text-white/60 text-lg">
            Drag, drop, and organize your ideas
          </p>
        </div>

        <AddItemPanel addItem={addItem} />

        <DndProvider backend={HTML5Backend}>
          <DropArea items={items} moveItem={moveItem} addItem={addItem} />
        </DndProvider>
      </div>
    </div>
  );
};

export default ClipboardPage;