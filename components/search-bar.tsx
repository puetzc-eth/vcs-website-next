"use client";

import { useState, useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { Search, X } from "lucide-react";

interface SearchResult {
  category: "projects" | "teaching" | "documents";
  key: string;
  label: string;
}

interface SearchBarProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SearchBar({ isOpen, onOpenChange }: SearchBarProps) {
  const t = useTranslations("search");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const categoryIcons: Record<string, string> = {
    projects: "💼",
    teaching: "📚",
    documents: "📄",
  };

  const searchData: SearchResult[] = [
    { category: "projects", key: "labTour", label: t("results.projects.labTour") },
    { category: "projects", key: "research", label: t("results.projects.research") },
    { category: "projects", key: "collaboration", label: t("results.projects.collaboration") },
    { category: "teaching", key: "tutoring", label: t("results.teaching.tutoring") },
    { category: "teaching", key: "workshops", label: t("results.teaching.workshops") },
    { category: "teaching", key: "mentoring", label: t("results.teaching.mentoring") },
    { category: "documents", key: "exams", label: t("results.documents.exams") },
    { category: "documents", key: "summaries", label: t("results.documents.summaries") },
    { category: "documents", key: "guides", label: t("results.documents.guides") },
  ];

  useEffect(() => {
    if (query.trim() === "") {
      setResults([]);
      return;
    }

    const filtered = searchData.filter((item) =>
      item.label.toLowerCase().includes(query.toLowerCase())
    );
    setResults(filtered);
  }, [query]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        onOpenChange(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onOpenChange]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      onOpenChange(false);
      setQuery("");
    }
  };

  const groupedResults = results.reduce((acc, result) => {
    if (!acc[result.category]) {
      acc[result.category] = [];
    }
    acc[result.category].push(result);
    return acc;
  }, {} as Record<string, SearchResult[]>);

  return (
    <div ref={containerRef} className={`search-container ${isOpen ? 'search-open' : ''}`}>
      <button
        onClick={() => onOpenChange(!isOpen)}
        className="header-icon-btn"
        aria-label={isOpen ? "Close search" : "Open search"}
      >
        <Search size={20} />
      </button>
      
      <div className="search-input-wrapper">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={t("placeholder")}
          className="search-input"
        />
        {query && (
          <button
            onClick={() => setQuery("")}
            className="search-close"
            aria-label="Clear search"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {isOpen && query.trim() !== "" && (
        <div className="search-results">
          {results.length === 0 ? (
            <div className="search-no-results">{t("noResults")}</div>
          ) : (
            Object.entries(groupedResults).map(([category, items]) => (
              <div key={category} className="search-category">
                <div className="search-category-header">
                  <span className="search-category-icon">
                    {categoryIcons[category]}
                  </span>
                  <span>{t(`categories.${category}`)}</span>
                </div>
                {items.map((item) => (
                  <button
                    key={item.key}
                    className="search-result-item"
                    onClick={() => {
                      onOpenChange(false);
                      setQuery("");
                    }}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
