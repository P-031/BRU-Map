import MapComponent from '@/components/mapcomponents';

export default function HomePage() {
    return (
        <main style={{ padding: '2rem' }}>
            <h1>BRU Map</h1>
            <p>This is a map of the BRU</p>
            <hr style={{ margin: '1rem 0' }} />
            
            <MapComponent />
        </main>
    );
}