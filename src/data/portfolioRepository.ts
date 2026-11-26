import fallbackData from "../data/fallbackCv.json";
import type {
  PortfolioData,
  Profile,
  Project,
  Experience,
  Education,
  Certification,
  SkillMatrix,
} from "../types/portfolio";

export type PortfolioSource = "live" | "fallback";

export interface PortfolioLoadResult {
  data: PortfolioData;
  source: PortfolioSource;
  error: string | null;
}

export interface PortfolioAdapter {
  load(): Promise<PortfolioData>;
}

export const fallbackPortfolioData: PortfolioData =
  fallbackData as unknown as PortfolioData;

export function hasFirebaseConfig(): boolean {
  return Boolean(
    import.meta.env.VITE_FIREBASE_API_KEY &&
      import.meta.env.VITE_FIREBASE_PROJECT_ID
  );
}

export const fallbackPortfolioAdapter: PortfolioAdapter = {
  async load(): Promise<PortfolioData> {
    return fallbackPortfolioData;
  },
};

export const firestorePortfolioAdapter: PortfolioAdapter = {
  async load(): Promise<PortfolioData> {
    const [{ db }, { doc, getDoc, collection, getDocs, query, orderBy }] =
      await Promise.all([
        import("../lib/firebase"),
        import("firebase/firestore"),
      ]);

    let remoteHits = 0;

    const fetchCollection = async <T extends { order?: number }>(
      collectionName: string,
      fallbackList: T[]
    ): Promise<T[]> => {
      try {
        let snapshot;
        try {
          snapshot = await getDocs(
            query(collection(db, collectionName), orderBy("order", "asc"))
          );
        } catch {
          snapshot = await getDocs(collection(db, collectionName));
        }

        if (snapshot && !snapshot.empty) {
          remoteHits += 1;
          const items: T[] = [];
          snapshot.forEach((docSnap) => {
            items.push({ id: docSnap.id, ...docSnap.data() } as unknown as T);
          });
          items.sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
          return items;
        }
      } catch (err) {
        console.warn(`Firestore read failed for '${collectionName}':`, err);
      }
      return fallbackList;
    };

    const fetchProfile = async (): Promise<Profile> => {
      try {
        const snap = await getDoc(doc(db, "metadata", "profile"));
        if (snap.exists()) {
          remoteHits += 1;
          return {
            ...fallbackPortfolioData.profile,
            ...snap.data(),
          } as Profile;
        }
      } catch (err) {
        console.warn("Firestore profile read failed:", err);
      }
      return fallbackPortfolioData.profile;
    };

    const fetchSkills = async (): Promise<SkillMatrix> => {
      try {
        const snap = await getDoc(doc(db, "skills", "matrix"));
        if (snap.exists()) {
          remoteHits += 1;
          return {
            ...fallbackPortfolioData.skills,
            ...snap.data(),
          } as SkillMatrix;
        }
      } catch (err) {
        console.warn("Firestore skills read failed:", err);
      }
      return fallbackPortfolioData.skills;
    };

    const [profile, projects, experiences, educations, certifications, skills] =
      await Promise.all([
        fetchProfile(),
        fetchCollection<Project>("projects", fallbackPortfolioData.projects),
        fetchCollection<Experience>(
          "experiences",
          fallbackPortfolioData.experiences
        ),
        fetchCollection<Education>(
          "educations",
          fallbackPortfolioData.educations
        ),
        fetchCollection<Certification>(
          "certifications",
          fallbackPortfolioData.certifications
        ),
        fetchSkills(),
      ]);

    if (remoteHits === 0) {
      throw new Error("Firestore returned no records; using local fallback.");
    }

    return {
      profile,
      projects,
      experiences,
      educations,
      certifications,
      skills,
    };
  },
};

export async function loadPortfolioData(
  adapter: PortfolioAdapter = hasFirebaseConfig()
    ? firestorePortfolioAdapter
    : fallbackPortfolioAdapter,
  timeoutMs = 3500
): Promise<PortfolioLoadResult> {
  if (adapter === fallbackPortfolioAdapter) {
    return {
      data: fallbackPortfolioData,
      source: "fallback",
      error: null,
    };
  }

  let timerId: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timerId = setTimeout(
      () => reject(new Error("Firestore query timeout")),
      timeoutMs
    );
  });

  try {
    const liveData = await Promise.race([adapter.load(), timeoutPromise]);
    return {
      data: liveData,
      source: "live",
      error: null,
    };
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : String(err);
    console.warn("[PortfolioRepository] Using local fallback:", errMsg);
    return {
      data: fallbackPortfolioData,
      source: "fallback",
      error: errMsg,
    };
  } finally {
    if (timerId !== undefined) clearTimeout(timerId);
  }
}
