import Footer from "@/components/user/global/footer/Footer";
import Header from "@/components/user/global/header/Header";

export default function PublicLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <div>
            <Header />
            {children}
            <Footer />
        </div>
    );
}
