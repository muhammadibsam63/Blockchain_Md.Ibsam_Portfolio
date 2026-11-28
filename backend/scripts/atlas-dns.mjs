// Atlas SRV lookups fail with the system resolver on this machine; use public DNS.
import dns from 'node:dns'
dns.setServers(['8.8.8.8', '1.1.1.1'])
