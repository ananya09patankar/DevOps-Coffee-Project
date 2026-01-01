import request from 'supertest';
import { expect } from 'chai';
import app from '../app.js';

describe('Coffee Delivery Service API', () => {
  describe('GET /coffees', () => {
    it('should return a list of available coffees', (done) => {
      request(app)
        .get('/coffees')
        .end((err, res) => {
          expect(res.statusCode).to.equal(200);
          expect(res.body).to.be.an('array');
          done(err);
        });
    });
  });

  describe('POST /order', () => {
    it('should place an order', (done) => {
      request(app)
        .post('/order')
        .send({ coffeeId: 1, quantity: 2 })
        .end((err, res) => {
          expect(res.statusCode).to.equal(201);
          expect(res.body).to.be.an('object');
          expect(res.body).to.have.property('orderId');
          done(err);
        });
    });

    it('should return an error for invalid coffee ID', (done) => {
      request(app)
        .post('/order')
        .send({ coffeeId: 999, quantity: 2 })
        .end((err, res) => {
          expect(res.statusCode).to.equal(400);
          done(err);
        });
    });
  });

  describe('GET /orders', () => {
    it('should return a list of placed orders', (done) => {
      request(app)
        .get('/orders')
        .end((err, res) => {
          expect(res.statusCode).to.equal(200);
          expect(res.body).to.be.an('array');
          done(err);
        });
    });
  });

  describe('GET /health', () => {
    it('should return health status', (done) => {
      request(app)
        .get('/health')
        .end((err, res) => {
          expect(res.statusCode).to.equal(200);
          expect(res.body).to.be.an('object');
          expect(res.body).to.have.property('status', 'healthy');
          expect(res.body).to.have.property('version');
          expect(res.body).to.have.property('uptime');
          expect(res.body).to.have.property('timestamp');
          expect(res.body).to.have.property(
            'service',
            'coffee-delivery-service'
          );
          done(err);
        });
    });

    it('should return uptime as a number', (done) => {
      request(app)
        .get('/health')
        .end((err, res) => {
          expect(res.statusCode).to.equal(200);
          expect(res.body.uptime).to.be.a('number');
          expect(res.body.uptime).to.be.at.least(0);
          done(err);
        });
    });
  });

  describe('POST /checkout', () => {
    it('should process checkout with valid items', (done) => {
      request(app)
        .post('/checkout')
        .send({
          items: [
            { coffeeId: 1, quantity: 2 },
            { coffeeId: 2, quantity: 1 },
          ],
        })
        .end((err, res) => {
          expect(res.statusCode).to.equal(201);
          expect(res.body).to.have.property(
            'message',
            'Checkout completed successfully'
          );

          expect(res.body).to.have.property('orders');
          expect(res.body.orders).to.be.an('array').with.lengthOf(2);
          done(err);
        });
    });

    it('should return error for empty items array', (done) => {
      request(app)
        .post('/checkout')
        .send({ items: [] })
        .end((err, res) => {
          expect(res.statusCode).to.equal(400);
          expect(res.body).to.have.property('error');
          done(err);
        });
    });

    it('should return error for missing items', (done) => {
      request(app)
        .post('/checkout')
        .send({})
        .end((err, res) => {
          expect(res.statusCode).to.equal(400);
          expect(res.body).to.have.property('error');
          done(err);
        });
    });

    it('should return error for invalid coffee ID', (done) => {
      request(app)
        .post('/checkout')
        .send({
          items: [{ coffeeId: 999, quantity: 1 }],
        })
        .end((err, res) => {
          expect(res.statusCode).to.equal(400);
          expect(res.body).to.have.property('error');

          done(err);
        });
    });

    it('should return error for invalid quantity (zero)', (done) => {
      request(app)
        .post('/checkout')
        .send({
          items: [{ coffeeId: 1, quantity: 0 }],
        })
        .end((err, res) => {
          expect(res.statusCode).to.equal(400);
          expect(res.body).to.have.property('error');
          done(err);
        });
    });

    it('should return error for invalid quantity (negative)', (done) => {
      request(app)
        .post('/checkout')
        .send({
          items: [{ coffeeId: 1, quantity: -1 }],
        })
        .end((err, res) => {
          expect(res.statusCode).to.equal(400);
          expect(res.body).to.have.property('error');
          done(err);
        });
    });

    it('should return error for missing quantity', (done) => {
      request(app)
        .post('/checkout')
        .send({
          items: [{ coffeeId: 1 }],
        })
        .end((err, res) => {
          expect(res.statusCode).to.equal(400);
          expect(res.body).to.have.property('error');
          done(err);
        });
    });

    describe('POST /checkout', () => {
      it('should process checkout with valid items', (done) => {
        request(app)
          .post('/checkout')
          .send({
            items: [
              { coffeeId: 1, quantity: 2 },
              { coffeeId: 2, quantity: 1 },
            ],
          })
          .end((err, res) => {
            expect(res.statusCode).to.equal(201);

            expect(res.body).to.have.property(
              'message',
              'Checkout completed successfully'
            );

            expect(res.body).to.have.property('orders');
            expect(res.body.orders).to.be.an('array').with.lengthOf(2);

            done(err);
          });
      });

      it('should calculate correct totals for multiple items', (done) => {
        request(app)
          .post('/checkout')
          .send({
            items: [
              { coffeeId: 1, quantity: 3 },
              {
                coffeeId: 2,
                quantity: 2,
              },
            ],
          })
          .end((err, res) => {
            expect(res.statusCode).to.equal(201);

            expect(res.body.orders[0].total).to.equal(15);
            expect(res.body.orders[1].total).to.equal(6);

            done(err);
          });
      });
    });
  });
});
