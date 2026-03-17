const config1: Record<string, string | number> = {
    port: 3000,
    host: 'localhost',
};
console.log(config1);
console.log('config1.port', config1.port)
console.log('config1.host', config1.host)

// use satisfies
const config2 = {
    port: 3000,
    host: '127.0.0.1',
} satisfies Record<string, string | number>
console.log(config2);
console.log('config2.port', config2.port)
console.log('config2.host', config2.host)

const config3:Record<string, string | number | {name: string, price: number}> = {
    port: 3000,
    host: 'localhost',
    items: {name: 'host', price: 500}
}
console.log(config3)
console.log('config3.port', config3.port)
console.log('config3.host', config3.host)
console.log('config3.items', config3.items)
const config4 = {
    port: 3000,
    host: 'localhost',
    items: {name: 'host', price: 500}
} satisfies Record<string, string | number | {name: string, price: number}>
console.log(config4)
console.log('config4.port', config4.port)
console.log('config4.host', config4.host)
console.log('config4.items', config4.items)