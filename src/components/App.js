import React, { Component } from 'react';
import chart from '../logos/chart.png';
import btc from '../logos/btc.png';
import eth from '../logos/eth.png';
import link from '../logos/link.png';
import ada from '../logos/ada.png';
import xmr from '../logos/xmr.png';
import yfi from '../logos/yfi.png';
import lend from '../logos/lend.png';
import comp from '../logos/comp.png';
import uni from '../logos/uni.png';
import gnt from '../logos/gnt.png';
import './App.css'; // Ensure this points to your updated CSS
const axios = require("axios");

class App extends Component {
  constructor(props) {
    super(props);
    this.state = {
      ccData: [],
      ccGlobalMcap: '',
      loading: true,
      error: ''
    };
  }

  async componentDidMount() {
    await this.getDataWithRetry();
  }

  delay = (ms) => new Promise((res) => setTimeout(res, ms));

  getDataWithRetry = async (retries = 3, delayMs = 2000) => {
    const headers = {
      "content-type": "application/octet-stream",
      "x-rapidapi-host": "coinpaprika1.p.rapidapi.com",
      "x-rapidapi-key": "5db524cd3emsh2a87bc2472c0be8p18ade7jsn52dc05f32e77"
    };

    for (let attempt = 0; attempt < retries; attempt++) {
      try {
        const [tickersRes, globalRes] = await Promise.all([
          axios.get("https://coinpaprika1.p.rapidapi.com/tickers", { headers }),
          axios.get("https://coinpaprika1.p.rapidapi.com/global", { headers })
        ]);

        const coins = tickersRes.data;
        const ccArray = [
          { name: 'Bitcoin', img: btc },
          { name: 'Ethereum', img: eth },
          { name: 'Chainlink', img: link },
          { name: 'Cardano', img: ada },
          { name: 'Monero', img: xmr },
          { name: 'yearn.finance', img: yfi },
          { name: 'Aave', img: lend },
          { name: 'Compound', img: comp },
          { name: 'Uniswap', img: uni },
          { name: 'Golem', img: gnt }
        ];

        const matchedCoins = [];

        ccArray.forEach(cc => {
          const found = coins.find(c => c.name === cc.name);
          if (found) {
            found.img = cc.img;
            matchedCoins.push(found);
          }
        });

        this.setState({
          ccData: matchedCoins.sort((a, b) => a.rank - b.rank),
          ccGlobalMcap: globalRes.data.market_cap_usd,
          loading: false,
          error: ''
        });

        return;
      } catch (error) {
        if (error.response && error.response.status === 429 && attempt < retries - 1) {
          console.warn(`Rate limited. Retrying in ${delayMs}ms...`);
          await this.delay(delayMs);
        } else {
          console.error("API error:", error);
          this.setState({
            error: 'Failed to fetch data. Please try again later.',
            loading: false
          });
          return;
        }
      }
    }
  };

  render() {
    return (
      <div>
        {/* Navbar */}
        <nav className="navbar navbar-dark fixed-top flex-md-nowrap p-2 shadow text-monospace">
          <a
            className="navbar-brand d-flex align-items-center gap-2"
            href="/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <img
              src={chart}
              width="35"
              height="35"
              className="d-inline-block align-top"
              alt="Logo"
            />
            <span className="crypto-title">Crypt0 Track3r</span>
          </a>

          {this.state.loading ? (
            <div className="nav-item text-nowrap d-none d-sm-block">Loading...</div>
          ) : this.state.error ? (
            <div className="nav-item text-nowrap d-none d-sm-block text-danger">{this.state.error}</div>
          ) : (
            <li className="nav-item text-nowrap d-none d-sm-block">
              <small>Global Crypto Market:</small>&nbsp;$
              <a className="text-white"
                href="https://coinpaprika.com/market-overview/"
                target="_blank" rel="noopener noreferrer">
                {(this.state.ccGlobalMcap).toLocaleString("en-US")}
              </a>
            </li>
          )}
        </nav>

        {/* Table Section */}
        <div className="container-fluid mt-5 p-4" style={{ maxWidth: '90%' }}>
          <div className="row justify-content-center">
            <main role="main" className="col-lg-10 text-center">
              {this.state.error ? (
                <div className="text-danger">{this.state.error}</div>
              ) : (
                <table className="table table-striped table-hover table-bordered text-monospace shadow-lg">
                  <caption>
                    Data Source:&nbsp;
                    <a target="_blank" rel="noopener noreferrer" href="https://coinpaprika.com/">coinpaprika</a>
                  </caption>
                  <thead className="thead-dark">
                    <tr>
                      <th scope="col">Rank</th>
                      <th scope="col">Logo</th>
                      <th scope="col">Name</th>
                      <th scope="col">Price</th>
                      <th scope="col">Market Cap</th>
                    </tr>
                  </thead>
                  <tbody>
                    {this.state.ccData.map((data, key) => (
                      <tr key={key}>
                        <td>{data.rank}</td>
                        <td><img src={data.img} width="30" height="30" className="d-inline-block align-top" alt={data.name} /></td>
                        <td><a target="_blank" rel="noopener noreferrer" href={`https://coinpaprika.com/coin/${data.id}`}>{data.name}</a></td>
                        <td>${data.quotes.USD.price.toFixed(2)}</td>
                        <td>${data.quotes.USD.market_cap.toLocaleString("en-US")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </main>
          </div>
        </div>
      </div>
    );
  }
}

export default App;
