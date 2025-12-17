"use client"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { products } from "@/dummy/product";
import { homeApi, Product } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import { SearchIcon, X, Star, Clock, Loader2 } from "lucide-react";
import { useEffect, useRef, useState, useCallback } from "react";
import { debounce } from "lodash";
import { useRouter } from "next/navigation";

export default function SearchBar() {
  const [searchValue, setSearchValue] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [debouncedValue, setDebouncedValue] = useState("");
  const router = useRouter()

  // Debounce function to update search value
  const debouncedSearch = useCallback(
    debounce((value: string) => {
      setDebouncedValue(value);
    }, 500), // 500ms delay
    []
  );

  const {
    data: searchData,
    isLoading: searchLoading,
    isFetching
  } = useQuery({
    queryKey: ['globalSearch', debouncedValue],
    queryFn: () => homeApi.globalSearchData(debouncedValue),
    enabled: debouncedValue.length >= 2, // Only search when at least 2 chars
    retry: false,
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });

  console.log(searchData)

  const containerRef = useRef<HTMLDivElement>(null);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchValue(value);

    // Show search results when user types
    if (value.trim() !== "") {
      setIsSearching(true);
      debouncedSearch(value);
    } else {
      setIsSearching(false);
      setShowResults(false);
      setDebouncedValue(""); // Clear debounced value
    }
  };

  const clearSearch = () => {
    setSearchValue("");
    setDebouncedValue("");
    setIsSearching(false);
    setShowResults(false);
  };

  const handleSearchSubmit = () => {
    if (searchValue.trim() !== "") {
      // Submit the current value immediately
      setDebouncedValue(searchValue);
      setShowResults(true);
    }
  };

  // Update showResults when we have data
  useEffect(() => {
    if (debouncedValue.length >= 2 && searchData && !searchLoading) {
      setShowResults(true);
    }
  }, [searchData, searchLoading, debouncedValue]);

  useEffect(() => {
    const clickOutsideHandler = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsSearching(false);
      }
    };

    window.addEventListener("mousedown", clickOutsideHandler);
    return () => {
      window.removeEventListener("mousedown", clickOutsideHandler);
      debouncedSearch.cancel(); // Cleanup debounce
    };
  }, [debouncedSearch]);

  // Get products from API response or use filtered dummy data as fallback
  const apiProducts = searchData?.data || [];
  const hasApiResults = apiProducts.length > 0;

  // Fallback to filtering dummy products if API returns empty
  const filteredProducts = hasApiResults
    ? apiProducts
    : searchValue
      ? products.filter((product) =>
        product.name.toLowerCase().includes(searchValue.toLowerCase())
      ).slice(0, 8)
      : [];

  const popularProducts = products.slice(0, 6);

  const isLoading = searchLoading || isFetching;

  const handleProductClick = (product: Product) => {
    router.push(`/products/${product.name}`);
    console.log('product:', product)
    if (localStorage.getItem("product_id")) {
      localStorage.removeItem("product_id");
    }
    localStorage.setItem("product_id", product._id);
  };


  return (
    <div className="w-full max-w-3xl relative" ref={containerRef}>
      {/* Search Input */}
      <div className="relative">
        <InputGroup className="overflow-hidden">
          <InputGroupAddon className="bg-white">
            <SearchIcon className="text-gray-500 w-5 h-5" />
          </InputGroupAddon>
          <InputGroupInput
            placeholder="Search for products, brands, and more..."
            value={searchValue}
            onChange={handleSearchChange}
            onFocus={() => setIsSearching(true)}
            className="py-3 text-base placeholder-gray-500 focus:outline-none"
            onKeyPress={(e) => e.key === 'Enter' && handleSearchSubmit()}
          />

          {isLoading ? (
            <div className="px-2">
              <Loader2 className="w-4 h-4 text-primary animate-spin" />
            </div>
          ) : searchValue && (
            <div
              className="cursor-pointer px-2 transition-colors hover:bg-gray-100 rounded"
              onClick={clearSearch}
            >
              <X className="w-4 h-4 text-gray-500" />
            </div>
          )}

          <InputGroupAddon align="inline-end" className="border-l border-gray-300">
            <InputGroupButton
              className="cursor-pointer hover:bg-transparent font-medium"
              onClick={handleSearchSubmit}
            >
              Search
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </div>

      {isSearching && (
        <div className="absolute left-0 mt-2 w-full bg-white border border-gray-200 rounded-lg shadow-xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-5 duration-200">
          {/* Search Header */}
          <div className="p-4 border-b border-gray-100 bg-white">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold text-gray-800">
                {searchValue ? `Search results for "${searchValue}"` : "Popular Products"}
              </h2>
              {searchValue && !isLoading && (
                <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded">
                  {filteredProducts.length} found
                </span>
              )}
            </div>
            {isLoading && (
              <div className="flex items-center gap-2 mt-2 text-sm text-gray-500">
                <Loader2 className="w-4 h-4 animate-spin" />
                Searching...
              </div>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto">
            {isLoading ? (
              <div className="flex justify-center items-center py-12">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
                <span className="ml-2 text-gray-600">Searching...</span>
              </div>
            ) : searchValue ? (
              showResults && searchData?.results?.products.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 p-4">
                  {searchData?.results?.products?.map((product: any, index: number) => (
                    <div
                      key={product._id}
                      className="group bg-white rounded-lg border border-gray-200 hover:border-primary/50 hover:shadow-md transition-all duration-200 overflow-hidden cursor-pointer"
                      onClick={() => handleProductClick(product)}
                    >
                      {/* Product Image */}
                      <div className="relative overflow-hidden bg-gray-100 aspect-square">
                        <img
                          src={product.image || product.images?.[0] || "/placeholder-image.jpg"}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        {product.discountedPrice !== 0 && product.discountedPrice !== product.price && (
                          <div className="absolute top-2 left-2">
                            <span className="bg-red-500 text-white px-2 py-1 rounded text-xs font-bold">
                              SALE
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Product Info */}
                      <div className="p-3">
                        <h3 className="font-medium text-gray-800 line-clamp-2 text-sm mb-2">
                          {product.name}
                        </h3>

                        {/* Rating - Show only if available */}
                        {product.rating !== undefined && (
                          <div className="flex items-center gap-1 mb-2">
                            <div className="flex">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  className={`w-3 h-3 ${star <= Math.round(product.rating || 0) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                                    }`}
                                />
                              ))}
                            </div>
                            <span className="text-xs text-gray-500">({product.reviewCount || 0})</span>
                          </div>
                        )}

                        {/* Price */}
                        <div className="flex items-center gap-2">
                          {product.discountedPrice !== 0 && product.discountedPrice !== product.price ? (
                            <>
                              <span className="text-base font-bold text-primary">
                                Rs {product.discountedPrice || product.discoutPrice}
                              </span>
                              <span className="text-sm text-gray-500 line-through">
                                Rs {product.price}
                              </span>
                            </>
                          ) : (
                            <span className="text-base font-bold text-primary">
                              Rs {product.price}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <SearchIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <h3 className="text-base font-medium text-gray-600 mb-1">No products found</h3>
                  <p className="text-gray-500 text-sm">Try different keywords o                           r check out popular products</p>
                </div>
              )
            ) : (
              /* Popular Products Section - When search is empty */
              <div className="p-4">
                <h3 className="font-semibold text-gray-700 mb-3 text-sm">Trending Now</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {searchData?.results?.products?.map((product: any) => (
                    <div
                      key={product.id}
                      className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200 hover:border-primary/50 hover:bg-gray-50 transition-colors duration-200 cursor-pointer group"
                      onClick={() => {
                        setSearchValue(product.name);
                        setDebouncedValue(product.name);
                        setShowResults(true);
                        router.push(`/products/${product.name}`)
                      }}
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-12 h-12 object-cover rounded"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-gray-800 text-sm line-clamp-1 group-hover:text-primary">
                          {product.name}
                        </h4>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-sm font-semibold text-primary">
                            Rs {product.discoutPrice || product.price}
                          </span>
                          {product.discoutPrice !== 0 && (
                            <span className="text-xs text-gray-500 line-through">
                              Rs {product.price}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {searchValue && showResults && filteredProducts.length > 0 && (
            <div className="p-3 border-t border-gray-100 bg-gray-50">
              <button className="w-full text-center text-primary font-medium hover:text-primary/80 transition-colors py-2 text-sm cursor-pointer">
                View all {filteredProducts.length} products →
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}