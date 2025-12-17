"use client"

import { categoryApi, Category } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import { ChevronDown, MenuIcon, Clock } from "lucide-react";
import { useState, useEffect } from "react";
import Link from "next/link";

function CategoryMenu() {
  const { data: categoriesResponse, isLoading } = useQuery({
    queryKey: ['categoriesData'],
    queryFn: categoryApi.getCategories,
  })

  const [isOpen, setIsOpen] = useState(false);
  const categories = categoriesResponse?.data || [];

  const handleCategoryClick = (category: Category) => {
    console.log('Selected category:', category);
    localStorage.setItem("categoryId", category._id)
    setIsOpen(false);
  };

  const handleClose = () => {
    setIsOpen(false);
  };

  return (
    <div className="relative">
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 bg-primary text-white px-4 py-3 rounded-t-lg hover:bg-primary/90 transition-colors cursor-pointer"
      >
        <MenuIcon className="w-4 h-4" />
        <span className="font-medium">Categories</span>
        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/20 z-40"
            onClick={handleClose}
          />

          {/* Menu Container */}
          <div className="absolute top-full left-0 mt-2 bg-white rounded-lg shadow-xl border border-gray-200 z-50 min-w-64 max-w-sm overflow-hidden">
            {/* Header */}
            <div className="flex items-center border-b border-gray-200 bg-gray-50 p-3">
              <span className="flex-1 text-center text-sm font-medium text-gray-700">
                All Categories
              </span>
            </div>

            {/* Categories List */}
            <div className="max-h-80 overflow-y-auto">
              {isLoading ? (
                <div className="p-8 text-center">
                  <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
                  <p className="mt-2 text-sm text-gray-600">Loading categories...</p>
                </div>
              ) : categories.length === 0 ? (
                <div className="p-8 text-center text-sm text-gray-500">
                  No categories available
                </div>
              ) : (
                <div className="p-2">
                  {categories.map((category: any, index: number) => (
                    <div key={category._id} className="group">
                      <Link
                        href={`/categories/${category.slug}`}
                        onClick={() => handleCategoryClick(category)}
                        className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-primary/5 transition-colors cursor-pointer"
                      >
                        {/* Category Image */}
                        <div className="w-10 h-10 rounded-md overflow-hidden bg-gray-100 flex-shrink-0">
                          <img
                            src={category.image}
                            alt={category.name}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        {/* Category Name */}
                        <span className="text-sm font-medium text-gray-700 group-hover:text-primary flex-1">
                          {category.name}
                        </span>
                      </Link>

                      {/* Separator */}
                      {index !== categories.length - 1 && (
                        <div className="mx-3 border-b border-gray-100" />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// Main Header Component
export default function BottomHeader() {
  return (
    <div className="border-b border-primary bg-white">
      <div className="mx-auto px-4 sm:px-8">
        <div className="flex items-center justify-between">
          {/* Left: Category Menu */}
          <div className="flex items-center gap-8">
            <CategoryMenu />

            {/* Navigation Links */}
            <nav className="hidden md:block">
              <ul className="flex gap-6">
                {['Home', 'Shop', 'Deals', 'About', 'Contact'].map((item) => (
                  <li key={item}>
                    <a href="#" className="text-gray-700 hover:text-primary font-medium transition-colors text-sm">
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5" />
            <span className="text-sm text-gray-600">Recently Viewed</span>
          </div>
        </div>
      </div>
    </div>
  );
}