import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
    const posts = [
        {
            title: "Goldpreis Prognose 2026: Warum Gold das sicherste Investment bleibt",
            slug: "goldpreis-prognose-2026",
            content: "Der Goldpreis hat in den letzten Monaten eine beeindruckende Rallye hingelegt. Experten erwarten, dass geopolitische Spannungen und die Inflationsangst den Kurs weiter über die Marke von 2.500 USD treiben werden...",
            excerpt: "Experten-Analyse zur Goldpreisentwicklung im Jahr 2026 und warum Anleger jetzt handeln sollten.",
            category: "Marktbericht"
        },
        {
            title: "Silber als Geheimtipp: Unterbewertet im Vergleich zu Gold?",
            slug: "silber-geheimtipp-2026",
            content: "Während Gold alle Schlagzeilen dominiert, entwickelt sich Silber im Schatten der großen Edelmetalle prächtig. Das Gold-Silber-Ratio deutet auf eine massive Unterbewertung hin...",
            excerpt: "Warum Silber aktuell ein höheres Gewinnpotenzial als Gold bieten könnte.",
            category: "Marktbericht"
        }
    ]

    for (const post of posts) {
        await prisma.post.upsert({
            where: { slug: post.slug },
            update: {},
            create: post,
        })
    }
}

main()
    .then(async () => {
        await prisma.$disconnect()
    })
    .catch(async (e) => {
        console.error(e)
        await prisma.$disconnect()
        process.exit(1)
    })
