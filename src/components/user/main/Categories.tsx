import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { Category } from "@/lib/api";

export default function Categories({ title, categories }: { title: string; categories: Category[] }) {
  const router = useRouter();

  return (
    <section className="py-12 w-full">
      <div className="w-full mx-auto px-4 sm:px-8">
        {/* Section Header with Divider */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-6">
            <div className="flex-1 h-px bg-primary w-full"></div>
            <h2 className="text-2xl md:text-3xl font-semibold mx-6">
              {title}
            </h2>
            <div className="flex-1 h-px bg-primary"></div>
          </div>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-6 2xl:grid-cols-8 gap-6">
          {categories.map((category) => (
            <div
              key={category._id}
              onClick={() => router.push("/categories/" + encodeURIComponent(category.slug))}
              className="group bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer border border-gray-100 hover:border-primary/20"
            >
              {/* Image Container */}
              <div className="relative overflow-hidden bg-gray-100">
                <img
                  src={category.image}
                  alt={category.name}
                  className="w-full h-40 object-cover group-hover:scale-110 transition-transform duration-500"
                />
                {/* Overlay Gradient */}
                <div className="absolute inset-0 bg-linear-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>

              {/* Content */}
              <div className="p-4 text-center">
                <h3 className="font-semibold text-gray-800 group-hover:text-primary transition-colors duration-200 mb-1 capitalize">
                  {category.name}
                </h3>
              </div>

              {/* Hover Arrow */}
              <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-2 group-hover:translate-x-0">
                <div className="bg-primary text-white p-2 rounded-full shadow-lg">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}