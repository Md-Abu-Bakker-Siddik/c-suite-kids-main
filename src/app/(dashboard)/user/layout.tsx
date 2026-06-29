export default function Layout({
    children,
}: Readonly<{
    children: React.ReactNode
}>) {
    return (
        <div>
            <div className="container mx-auto px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10 text-center md:text-start">
                <h1 className="text-balance text-2xl font-bold sm:text-3xl md:text-4xl lg:text-5xl">
                    <span className="text-primary">Your Learning Journey</span>
                </h1>
                <p className="mt-2 text-pretty text-sm text-muted-foreground sm:mt-2 sm:text-lg md:text-lg">
                    Progress through phases in each level to master storytelling
                </p>
            </div>
            <div className="container mx-auto px-2 sm:px-4 md:px-6 lg:px-8 py-2">
                {children}
            </div>
        </div>
    )
}
