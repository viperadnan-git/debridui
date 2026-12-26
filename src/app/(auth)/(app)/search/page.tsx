import { Suspense } from "react";
import { SearchView } from "./_components/search-view";

export default function SearchPage() {
    return (
        <div className="pb-16 [--field-h:3.25rem]">
            <h1 className="sr-only">Search</h1>
            <Suspense fallback={null}>
                <SearchView />
            </Suspense>
        </div>
    );
}
