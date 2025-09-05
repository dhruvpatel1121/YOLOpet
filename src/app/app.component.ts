import { Component, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';

interface Pet {
  id: string;
  globalIndex: number;
  name: string;
  type: string;
  age: string;
  gender: string;
  personality: string;
  color: string;
  weight: string;
  vaccinated: boolean;
  trained: boolean;
  description: string;
  imageUrl: string;
}

interface PetResponse {
  total: number;
  page: number;
  pageSize: number;
  pets: Pet[];
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  title = 'YOLO Pet Adoption';
  
  // Virtual scrolling properties
  itemHeight = 80; // Height of each pet row in pixels
  visibleItems = 20; // Number of items to display at once
  totalPets = 100000000; // 100M+ pets
  scrollHeight = 0;
  containerHeight = 0;
  
  // Data management
  pets$ = new BehaviorSubject<Pet[]>([]);
  displayedPets: Pet[] = [];
  currentOffset = 0;
  loading = false;
  
  // Selected pet
  selectedPet: Pet | null = null;
  showDetails = false;
  
  // Cache for loaded pets
  private petsCache = new Map<number, Pet[]>();
  
  constructor(private http: HttpClient) {
    this.scrollHeight = this.totalPets * this.itemHeight;
    this.containerHeight = this.visibleItems * this.itemHeight;
  }
  
  ngOnInit() {
    this.loadPets(0);
  }
  
  onScroll(event: Event) {
    const element = event.target as HTMLElement;
    const scrollTop = element.scrollTop;
    
    // Calculate which items should be visible
    const startIndex = Math.floor(scrollTop / this.itemHeight);
    const endIndex = Math.min(
      startIndex + this.visibleItems,
      this.totalPets
    );
    
    // Update offset for positioning
    this.currentOffset = startIndex * this.itemHeight;
    
    // Load pets if not in cache
    this.loadPetsForRange(startIndex, endIndex);
  }
  
  private loadPetsForRange(startIndex: number, endIndex: number) {
    const pageSize = 20;
    const startPage = Math.floor(startIndex / pageSize);
    const endPage = Math.floor(endIndex / pageSize);
    
    for (let page = startPage; page <= endPage; page++) {
      if (!this.petsCache.has(page)) {
        this.loadPets(page);
      }
    }
    
    // Update displayed pets from cache
    this.updateDisplayedPets(startIndex, endIndex);
  }
  
  private updateDisplayedPets(startIndex: number, endIndex: number) {
    const pets: Pet[] = [];
    
    for (let i = startIndex; i < endIndex; i++) {
      const page = Math.floor(i / 20);
      const indexInPage = i % 20;
      const pagePets = this.petsCache.get(page);
      
      if (pagePets && pagePets[indexInPage]) {
        pets.push(pagePets[indexInPage]);
      }
    }
    
    this.displayedPets = pets;

    if (pets.length < this.visibleItems) {
      const requiredPages: number[] = [];
      for (let i = startIndex; i < endIndex; i++) {
        const page = Math.floor(i / 20);
        if (!this.petsCache.has(page)) {
          requiredPages.push(page);
        }
      }
  
      // Trigger loads for missing pages
      requiredPages.forEach(page => this.loadPets(page));
    }
  }
  
  loadPets(page: number) {
    console.log('Loading pets for page:', page);
    if (this.loading || this.petsCache.has(page)) return;
    
    this.loading = true;
    const offset = page * 20;
    
    // Use the actual API endpoint
    this.http.get<PetResponse>(`http://localhost:3000/api/pets?page=${page}&pageSize=20`).pipe(
      tap(response => {
        this.totalPets = response.total;
        this.petsCache.set(page, response.pets);
        console.log('Pets loaded for page:', response.pets);
        this.updateDisplayedPets(
          Math.floor(this.currentOffset / this.itemHeight),
          Math.ceil((this.currentOffset + this.containerHeight) / this.itemHeight)
        );
      }),
      catchError(error => {
        console.error('Error loading pets:', error);
        return of(null);
      })
    ).subscribe(() => {
      this.loading = false;
    });
  }
  
  selectPet(pet: Pet) {
    this.selectedPet = pet;
    this.showDetails = true;
  }
  
  closeDetails() {
    this.showDetails = false;
    setTimeout(() => {
      this.selectedPet = null;
    }, 300);
  }
  
  adoptPet() {
    if (this.selectedPet) {
      alert(`Thank you for your interest in adopting ${this.selectedPet.name}! Our team will contact you shortly.`);
      this.closeDetails();
    }
  }
  
  getAgeLabel(age: string): string {
    return age;
  }
}