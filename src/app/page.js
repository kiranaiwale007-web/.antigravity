"use client";
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { dbService } from '@/services/db';
import { MOCK_CITIES } from '@/lib/mockData';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Badge from '@/components/ui/Badge';
import { MapPin, Search, Calendar as CalendarIcon, Star } from 'lucide-react';
import styles from './page.module.css';

export default function Home() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchVendors() {
      setLoading(true);
      const { data } = await dbService.getVendors({ search: searchTerm, city: selectedCity });
      if (data) setVendors(data);
      setLoading(false);
    }
    const timer = setTimeout(fetchVendors, 500);
    return () => clearTimeout(timer);
  }, [searchTerm, selectedCity]);

  return (
    <main className={styles.main}>
      {/* Hero / Search Section */}
      <section className={styles.hero}>
        <div className="container">
          <h1 className="text-gradient" style={{ fontSize: '2rem', marginBottom: '1rem' }}>Find the Perfect Beat</h1>
          <div className={styles.filters}>
            <div className={styles.searchBox}>
              <Search className={styles.searchIcon} size={20} />
              <input
                type="text"
                placeholder="Search bands, DJs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={styles.searchInput}
              />
            </div>
            <div className={styles.row}>
              <select
                className={styles.select}
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
              >
                <option value="">All Cities</option>
                {MOCK_CITIES.map(city => <option key={city} value={city}>{city}</option>)}
              </select>
              <input
                type="date"
                className={styles.dateInput}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Feed */}
      <section className="container" style={{ paddingBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Top Performers</h2>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>Loading artists...</div>
        ) : (
          <div className={styles.grid}>
            {vendors.map(vendor => (
              <Link key={vendor.id} href={`/vendor/${vendor.id}`}>
                <Card hover className={styles.vendorCard}>
                  <div className={styles.imageContainer}>
                    <img src={vendor.image || 'https://placehold.co/600x400?text=No+Image'} alt={vendor.name} className={styles.image} />
                    <div className={styles.priceTag}>₹{vendor.price ? vendor.price.toLocaleString() : 'On Request'}</div>
                  </div>
                  <div className={styles.content}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>{vendor.name}</h3>
                      <Badge variant="primary">{vendor.rating || 'New'} <Star size={10} fill="currentColor" /></Badge>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '4px' }}>
                      <MapPin size={14} /> {vendor.city} • {vendor.type}
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
            {vendors.length === 0 && (
              <p style={{ textAlign: 'center', color: 'var(--text-muted)', gridColumn: '1/-1', padding: '2rem' }}>
                No vendors found matching your criteria.
              </p>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
